import { and, eq, isNull } from 'drizzle-orm';
import type { Json, ProviderSlug } from '@ai-brands/shared';
import type { Database } from '../client.js';
import { answers, brandMentions } from '../schema.js';

export type AnswerRow = typeof answers.$inferSelect;

export type InsertAnswerInput = {
  runId: number;
  questionId: number;
  provider: ProviderSlug;
  answerText: string;
  modelVersion: string;
  tokens: number;
  searchCalls: number;
  costUsd: number;
  rawResponse: Json;
};

export function createAnswersRepo(db: Database) {
  return {
    async find(runId: number, questionId: number, provider: ProviderSlug): Promise<AnswerRow | undefined> {
      const rows = await db
        .select()
        .from(answers)
        .where(
          and(eq(answers.runId, runId), eq(answers.questionId, questionId), eq(answers.provider, provider)),
        )
        .limit(1);
      return rows[0];
    },

    async getById(id: number): Promise<AnswerRow | undefined> {
      const rows = await db.select().from(answers).where(eq(answers.id, id)).limit(1);
      return rows[0];
    },

    async listUnextractedIds(): Promise<number[]> {
      const rows = await db
        .select({ id: answers.id })
        .from(answers)
        .leftJoin(brandMentions, eq(brandMentions.answerId, answers.id))
        .where(isNull(brandMentions.id));
      return rows.map((row) => row.id);
    },

    async insertIdempotent(input: InsertAnswerInput): Promise<AnswerRow | undefined> {
      const rows = await db
        .insert(answers)
        .values({
          runId: input.runId,
          questionId: input.questionId,
          provider: input.provider,
          answerText: input.answerText,
          modelVersion: input.modelVersion,
          tokens: input.tokens,
          searchCalls: input.searchCalls,
          costUsd: input.costUsd.toFixed(6),
          rawResponse: input.rawResponse,
        })
        .onConflictDoNothing({
          target: [answers.runId, answers.questionId, answers.provider],
        })
        .returning();
      return rows[0];
    },
  };
}

export type AnswersRepo = ReturnType<typeof createAnswersRepo>;
