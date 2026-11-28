import type { Queue } from 'bullmq';
import { BadRequestError, NotFoundError, type ProviderJobData, type ProviderSlug } from '@ai-brands/shared';
import { providerJobId } from '@ai-brands/shared';
import type { ProvidersRepo, QuestionsRepo, RunsRepo, UsageRepo } from '@ai-brands/db';
import { toIso, toIsoRequired, toNumber } from '../dates.js';

export function createRunsService(deps: {
  runs: RunsRepo;
  questions: QuestionsRepo;
  providers: ProvidersRepo;
  usage: UsageRepo;
  queues: Map<ProviderSlug, Queue<ProviderJobData>>;
  budgetUsd: number;
}) {
  return {
    async list() {
      const rows = await deps.runs.list();
      return { items: await Promise.all(rows.map((row) => mapRun(row, deps))) };
    },

    async get(id: number) {
      const row = await deps.runs.getById(id);
      if (!row) {
        throw new NotFoundError('Run not found');
      }
      return mapRun(row, deps);
    },

    async start() {
      const questions = await deps.questions.list();
      if (questions.length === 0) {
        throw new BadRequestError('Seed questions before starting a run');
      }
      const enabled = await deps.providers.listEnabledSlugs();
      if (enabled.length === 0) {
        throw new BadRequestError('Enable at least one AI provider');
      }
      const run = await deps.runs.create(deps.budgetUsd);
      for (const question of questions) {
        for (const provider of enabled) {
          const queue = deps.queues.get(provider);
          if (!queue) {
            continue;
          }
          const data = { runId: run.id, questionId: question.id, provider };
          await queue.add('ask', data, { jobId: providerJobId(data) });
        }
      }
      return mapRun(run, deps, questions.length * enabled.length, 0);
    },
  };
}

export type RunsService = ReturnType<typeof createRunsService>;

async function mapRun(
  row: {
    id: number;
    status: string;
    budgetUsd: string;
    spentUsd: string;
    pauseReason: string | null;
    startedAt: Date | null;
    finishedAt: Date | null;
    createdAt: Date;
  },
  deps: { questions: QuestionsRepo; providers: ProvidersRepo; usage: UsageRepo; runs: RunsRepo },
  expectedTotal?: number,
  failedCount?: number,
) {
  const total =
    expectedTotal ??
    (await deps.questions.list()).length * (await deps.providers.listEnabledSlugs()).length;
  const failed =
    failedCount ??
    (await deps.usage.failureTotals(row.id)).reduce((sum, item) => sum + item.failureCount, 0);
  const jobCounts = await deps.runs.jobCounts(row.id, total, failed);
  return {
    id: row.id,
    status: row.status as 'pending' | 'running' | 'paused' | 'completed' | 'failed',
    budgetUsd: toNumber(row.budgetUsd),
    spentUsd: toNumber(row.spentUsd),
    pauseReason: row.pauseReason,
    startedAt: toIso(row.startedAt),
    finishedAt: toIso(row.finishedAt),
    createdAt: toIsoRequired(row.createdAt),
    jobCounts,
  };
}
