import { desc, eq, sql } from 'drizzle-orm';
import type { Database } from '../client.js';
import { answers, runs } from '../schema.js';

export type RunRow = typeof runs.$inferSelect;
export type RunStatus = 'pending' | 'running' | 'paused' | 'completed' | 'failed';

export type JobCounts = {
  total: number;
  completed: number;
  failed: number;
  pending: number;
};

export function createRunsRepo(db: Database) {
  return {
    async list(): Promise<RunRow[]> {
      return db.select().from(runs).orderBy(desc(runs.createdAt));
    },

    async getById(id: number): Promise<RunRow | undefined> {
      const rows = await db.select().from(runs).where(eq(runs.id, id)).limit(1);
      return rows[0];
    },

    async create(budgetUsd: number): Promise<RunRow> {
      const rows = await db
        .insert(runs)
        .values({
          status: 'running',
          budgetUsd: budgetUsd.toFixed(6),
          startedAt: new Date(),
        })
        .returning();
      const row = rows[0];
      if (!row) {
        throw new Error('Failed to insert run');
      }
      return row;
    },

    async setStatus(id: number, status: RunStatus, extra: Partial<Pick<RunRow, 'pauseReason' | 'finishedAt'>> = {}): Promise<void> {
      await db
        .update(runs)
        .set({
          status,
          pauseReason: extra.pauseReason ?? null,
          finishedAt: extra.finishedAt ?? null,
        })
        .where(eq(runs.id, id));
    },

    async addSpend(id: number, costUsd: number): Promise<RunRow | undefined> {
      const rows = await db
        .update(runs)
        .set({
          spentUsd: sql`${runs.spentUsd} + ${costUsd.toFixed(6)}::numeric`,
        })
        .where(eq(runs.id, id))
        .returning();
      return rows[0];
    },

    async jobCounts(runId: number, expectedTotal: number, failedCount: number): Promise<JobCounts> {
      const completedRows = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(answers)
        .where(eq(answers.runId, runId));
      const completed = completedRows[0]?.count ?? 0;
      const pending = Math.max(0, expectedTotal - completed - failedCount);
      return { total: expectedTotal, completed, failed: failedCount, pending };
    },
  };
}

export type RunsRepo = ReturnType<typeof createRunsRepo>;
