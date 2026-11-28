import { isProviderSlug, type ProviderSlug } from '@ai-brands/shared';
import { BadRequestError } from '@ai-brands/shared';
import type { AnalyticsRepo } from '@ai-brands/db';
import { toIsoRequired } from '../dates.js';

export function createAnalyticsService(analytics: AnalyticsRepo) {
  return {
    async list(query: { provider?: string; from?: string; to?: string }) {
      if (query.provider && !isProviderSlug(query.provider)) {
        throw new BadRequestError('Invalid provider');
      }
      const rows = await analytics.list({
        provider: query.provider as ProviderSlug | undefined,
        from: query.from ? new Date(query.from) : undefined,
        to: query.to ? new Date(query.to) : undefined,
      });
      return {
        items: rows.map((row) => ({
          runId: row.runId,
          questionId: row.questionId,
          questionText: row.questionText,
          provider: row.provider as ProviderSlug,
          brandName: row.brandName,
          rank: row.rank,
          date: toIsoRequired(row.date),
          citations: row.citations,
        })),
      };
    },
  };
}

export type AnalyticsService = ReturnType<typeof createAnalyticsService>;
