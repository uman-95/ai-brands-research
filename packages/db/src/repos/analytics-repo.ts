import { and, eq, gte, lte, sql } from 'drizzle-orm';
import type { ProviderSlug } from '@ai-brands/shared';
import type { Database } from '../client.js';
import { answers, brandMentions, citations, questions } from '../schema.js';

export type AnalyticsFilter = {
  provider?: ProviderSlug;
  from?: Date;
  to?: Date;
};

export type AnalyticsDbRow = {
  runId: number;
  questionId: number;
  questionText: string;
  provider: string;
  brandName: string;
  rank: number;
  date: Date;
  citations: { url: string; title: string }[];
};

export function createAnalyticsRepo(db: Database) {
  return {
    async list(filter: AnalyticsFilter): Promise<AnalyticsDbRow[]> {
      const conditions = [];
      if (filter.provider) {
        conditions.push(eq(answers.provider, filter.provider));
      }
      if (filter.from) {
        conditions.push(gte(answers.createdAt, filter.from));
      }
      if (filter.to) {
        conditions.push(lte(answers.createdAt, filter.to));
      }

      const where = conditions.length > 0 ? and(...conditions) : undefined;

      const rows = await db
        .select({
          runId: answers.runId,
          questionId: answers.questionId,
          questionText: questions.text,
          provider: answers.provider,
          brandName: brandMentions.brandName,
          rank: brandMentions.rank,
          date: answers.createdAt,
          mentionStart: brandMentions.startIndex,
          mentionEnd: brandMentions.endIndex,
          citations: sql<{ url: string; title: string; startIndex: number | null; endIndex: number | null }[]>`
            coalesce(
              (
                select json_agg(json_build_object(
                  'url', ${citations.url},
                  'title', ${citations.title},
                  'startIndex', ${citations.startIndex},
                  'endIndex', ${citations.endIndex}
                ))
                from ${citations}
                where ${citations.answerId} = ${answers.id}
              ),
              '[]'::json
            )
          `,
        })
        .from(brandMentions)
        .innerJoin(answers, eq(answers.id, brandMentions.answerId))
        .innerJoin(questions, eq(questions.id, answers.questionId))
        .where(where)
        .orderBy(answers.createdAt, brandMentions.rank);

      return rows.map((row) => {
        const overlapping = row.citations.filter((citation) => {
          if (row.mentionStart == null || row.mentionEnd == null) {
            return true;
          }
          if (citation.startIndex == null || citation.endIndex == null) {
            return true;
          }
          return citation.startIndex <= row.mentionEnd && citation.endIndex >= row.mentionStart;
        });
        const chosen = overlapping.length > 0 ? overlapping : row.citations;
        return {
          runId: row.runId,
          questionId: row.questionId,
          questionText: row.questionText,
          provider: row.provider,
          brandName: row.brandName,
          rank: row.rank,
          date: row.date,
          citations: chosen.map((c) => ({ url: c.url, title: c.title })),
        };
      });
    },
  };
}

export type AnalyticsRepo = ReturnType<typeof createAnalyticsRepo>;
