import { and, desc, eq, sql } from 'drizzle-orm';
import type { ProviderSlug } from '@ai-brands/shared';
import type { Database } from '../client.js';
import { runProviderUsage, runs } from '../schema.js';

export type UsageRow = typeof runProviderUsage.$inferSelect;

export type UsageListRow = {
  runId: number;
  provider: string;
  runStatus: string;
  runStartedAt: Date | null;
  tokens: number;
  searchCalls: number;
  costUsd: string;
  answerCount: number;
  successCount: number;
  failureCount: number;
  updatedAt: Date;
};

export function createUsageRepo(db: Database) {
  return {
    async addSuccess(
      runId: number,
      provider: ProviderSlug,
      usage: { tokens: number; searchCalls: number; costUsd: number },
    ): Promise<UsageRow> {
      const rows = await db
        .insert(runProviderUsage)
        .values({
          runId,
          provider,
          tokens: usage.tokens,
          searchCalls: usage.searchCalls,
          costUsd: usage.costUsd.toFixed(6),
          answerCount: 1,
          successCount: 1,
          failureCount: 0,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [runProviderUsage.runId, runProviderUsage.provider],
          set: {
            tokens: sql`${runProviderUsage.tokens} + ${usage.tokens}`,
            searchCalls: sql`${runProviderUsage.searchCalls} + ${usage.searchCalls}`,
            costUsd: sql`${runProviderUsage.costUsd} + ${usage.costUsd.toFixed(6)}::numeric`,
            answerCount: sql`${runProviderUsage.answerCount} + 1`,
            successCount: sql`${runProviderUsage.successCount} + 1`,
            updatedAt: new Date(),
          },
        })
        .returning();
      const row = rows[0];
      if (!row) {
        throw new Error('Failed to upsert run provider usage');
      }
      return row;
    },

    async addFailure(runId: number, provider: ProviderSlug): Promise<UsageRow> {
      const rows = await db
        .insert(runProviderUsage)
        .values({
          runId,
          provider,
          tokens: 0,
          searchCalls: 0,
          costUsd: '0',
          answerCount: 0,
          successCount: 0,
          failureCount: 1,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [runProviderUsage.runId, runProviderUsage.provider],
          set: {
            failureCount: sql`${runProviderUsage.failureCount} + 1`,
            updatedAt: new Date(),
          },
        })
        .returning();
      const row = rows[0];
      if (!row) {
        throw new Error('Failed to upsert run provider usage');
      }
      return row;
    },

    async markAlertSent(runId: number, provider: ProviderSlug): Promise<void> {
      await db
        .update(runProviderUsage)
        .set({ alertSent: true, updatedAt: new Date() })
        .where(and(eq(runProviderUsage.runId, runId), eq(runProviderUsage.provider, provider)));
    },

    async listByProvider(provider?: ProviderSlug): Promise<UsageListRow[]> {
      const conditions = provider ? eq(runProviderUsage.provider, provider) : undefined;
      return db
        .select({
          runId: runProviderUsage.runId,
          provider: runProviderUsage.provider,
          runStatus: runs.status,
          runStartedAt: runs.startedAt,
          tokens: runProviderUsage.tokens,
          searchCalls: runProviderUsage.searchCalls,
          costUsd: runProviderUsage.costUsd,
          answerCount: runProviderUsage.answerCount,
          successCount: runProviderUsage.successCount,
          failureCount: runProviderUsage.failureCount,
          updatedAt: runProviderUsage.updatedAt,
        })
        .from(runProviderUsage)
        .innerJoin(runs, eq(runs.id, runProviderUsage.runId))
        .where(conditions)
        .orderBy(runProviderUsage.provider, desc(runProviderUsage.updatedAt));
    },

    async failureTotals(runId: number): Promise<{ provider: string; failureCount: number }[]> {
      return db
        .select({
          provider: runProviderUsage.provider,
          failureCount: runProviderUsage.failureCount,
        })
        .from(runProviderUsage)
        .where(eq(runProviderUsage.runId, runId));
    },
  };
}

export type UsageRepo = ReturnType<typeof createUsageRepo>;
