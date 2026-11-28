import { Worker } from 'bullmq';
import { Redis } from 'ioredis';
import OpenAI from 'openai';
import { providerSlugs } from '@ai-brands/shared';
import { getEnv } from '@ai-brands/shared/env';
import {
  createAnswersRepo,
  createCitationsRepo,
  createMentionsRepo,
  createProvidersRepo,
  createQuestionsRepo,
  createRunsRepo,
  createUsageRepo,
  getDb,
  loadRootEnv,
} from '@ai-brands/db';
import { logger } from './logger.js';
import { initSentry } from './sentry.js';
import { createProviderRegistry } from './providers/registry.js';
import {
  createQueues,
  EXTRACTION_QUEUE_NAME,
  extractionJobId,
  providerQueueName,
  type ExtractionJobData,
  type ProviderJobData,
} from './queues.js';
import { processProviderJob } from './jobs/process-provider-job.js';
import { processExtractionJob } from './jobs/process-extraction-job.js';
import { maybeCompleteRun } from './jobs/complete-run.js';

loadRootEnv();

const env = getEnv();
initSentry(env.SENTRY_DSN);

const connection = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
const db = await getDb(env.DATABASE_URL);
const questions = createQuestionsRepo(db);
const answers = createAnswersRepo(db);
const citations = createCitationsRepo(db);
const mentions = createMentionsRepo(db);
const runs = createRunsRepo(db);
const usage = createUsageRepo(db);
const providers = createProvidersRepo(db);
const registry = createProviderRegistry({
  openaiApiKey: env.OPENAI_API_KEY,
  openaiModel: env.OPENAI_MODEL,
  geminiApiKey: env.GEMINI_API_KEY,
  geminiModel: env.GEMINI_MODEL,
});
const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
const { extractionQueue } = createQueues(connection);

const expectedTotalByRun = new Map<number, number>();

async function expectedTotal(runId: number): Promise<number> {
  const cached = expectedTotalByRun.get(runId);
  if (cached !== undefined) {
    return cached;
  }
  const [questionRows, enabled] = await Promise.all([questions.list(), providers.listEnabledSlugs()]);
  const total = questionRows.length * enabled.length;
  expectedTotalByRun.set(runId, total);
  return total;
}

for (const slug of providerSlugs) {
  const worker = new Worker<ProviderJobData>(
    providerQueueName(slug),
    async (job) => {
      await processProviderJob(job.data, {
        runs,
        questions,
        answers,
        citations,
        usage,
        registry,
        extractionQueue,
        budgetUsd: env.RUN_BUDGET_USD,
        failureRateThreshold: env.FAILURE_RATE_THRESHOLD,
        failureRateMinAttempts: env.FAILURE_RATE_MIN_ATTEMPTS,
      });
      await maybeCompleteRun(job.data.runId, await expectedTotal(job.data.runId), { runs, usage });
    },
    { connection, concurrency: env.PROVIDER_CONCURRENCY },
  );
  worker.on('failed', (job, error) => {
    logger.error({ err: error, jobId: job?.id, slug }, 'provider job failed');
  });
}

const extractionWorker = new Worker<ExtractionJobData>(
  EXTRACTION_QUEUE_NAME,
  async (job) => {
    await processExtractionJob(job.data.answerId, {
      answers,
      mentions,
      openai,
      model: env.OPENAI_MODEL,
    });
  },
  { connection, concurrency: 2 },
);
extractionWorker.on('failed', (job, error) => {
  logger.error({ err: error, jobId: job?.id }, 'extraction job failed');
});

const missingMentionIds = await answers.listUnextractedIds();
for (const answerId of missingMentionIds) {
  await extractionQueue.add('extract', { answerId }, { jobId: extractionJobId(answerId) });
}
if (missingMentionIds.length > 0) {
  logger.info({ count: missingMentionIds.length }, 'enqueued mention extraction for answers with no mentions');
}

logger.info('worker started');
