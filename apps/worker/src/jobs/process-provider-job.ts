import type { Queue } from 'bullmq';
import {
  PermanentError,
  RateLimitError,
  TransientError,
  extractionJobId,
  type AIProvider,
  type ProviderSlug,
  type ProviderSuccess,
} from '@ai-brands/shared';
import type {
  AnswersRepo,
  CitationsRepo,
  QuestionsRepo,
  RunsRepo,
  UsageRepo,
} from '@ai-brands/db';
import { getProvider } from '../providers/registry.js';
import { logger } from '../logger.js';
import { captureFailureRate } from '../sentry.js';
import type { ExtractionJobData, ProviderJobData } from '../queues.js';

export type ProviderJobDeps = {
  runs: RunsRepo;
  questions: QuestionsRepo;
  answers: AnswersRepo;
  citations: CitationsRepo;
  usage: UsageRepo;
  registry: Map<ProviderSlug, AIProvider>;
  extractionQueue: Queue<ExtractionJobData>;
  budgetUsd: number;
  failureRateThreshold: number;
  failureRateMinAttempts: number;
};

export async function processProviderJob(data: ProviderJobData, deps: ProviderJobDeps): Promise<void> {
  const run = await deps.runs.getById(data.runId);
  if (!run) {
    throw new PermanentError(`Run ${data.runId} not found`);
  }
  if (run.status === 'paused' || run.status === 'completed' || run.status === 'failed') {
    return;
  }
  if (Number(run.spentUsd) >= Number(run.budgetUsd)) {
    await deps.runs.setStatus(data.runId, 'paused', { pauseReason: 'budget_exceeded' });
    return;
  }

  const existing = await deps.answers.find(data.runId, data.questionId, data.provider);
  if (existing) {
    await enqueueExtraction(deps.extractionQueue, existing.id);
    return;
  }

  const question = await deps.questions.getById(data.questionId);
  if (!question) {
    throw new PermanentError(`Question ${data.questionId} not found`);
  }

  const adapter = getProvider(deps.registry, data.provider);
  let result: ProviderSuccess;
  try {
    result = await adapter.ask(question.text);
  } catch (error) {
    const usage = await deps.usage.addFailure(data.runId, data.provider);
    maybeAlertFailureRate(data, usage, deps);
    if (error instanceof RateLimitError || error instanceof TransientError) {
      throw error;
    }
    if (error instanceof PermanentError) {
      logger.warn({ err: error, ...data }, 'permanent provider failure');
      return;
    }
    throw error;
  }

  const inserted = await deps.answers.insertIdempotent({
    runId: data.runId,
    questionId: data.questionId,
    provider: data.provider,
    answerText: result.answerText,
    modelVersion: result.modelVersion,
    tokens: result.usage.tokens,
    searchCalls: result.usage.searchCalls,
    costUsd: result.usage.costUsd,
    rawResponse: result.rawResponse,
  });
  if (!inserted) {
    const conflict = await deps.answers.find(data.runId, data.questionId, data.provider);
    if (conflict) {
      await enqueueExtraction(deps.extractionQueue, conflict.id);
    }
    return;
  }
  await deps.citations.insertMany(inserted.id, result.citations);
  await deps.usage.addSuccess(data.runId, data.provider, result.usage);
  await deps.runs.addSpend(data.runId, result.usage.costUsd);
  await enqueueExtraction(deps.extractionQueue, inserted.id);
}

async function enqueueExtraction(queue: Queue<ExtractionJobData>, answerId: number): Promise<void> {
  await queue.add('extract', { answerId }, { jobId: extractionJobId(answerId) });
}

function maybeAlertFailureRate(
  data: ProviderJobData,
  usage: { successCount: number; failureCount: number; alertSent: boolean },
  deps: ProviderJobDeps,
): void {
  const attempts = usage.successCount + usage.failureCount;
  if (usage.alertSent || attempts < deps.failureRateMinAttempts) {
    return;
  }
  const rate = usage.failureCount / attempts;
  if (rate < deps.failureRateThreshold) {
    return;
  }
  captureFailureRate(data.runId, data.provider, rate);
  void deps.usage.markAlertSent(data.runId, data.provider);
}
