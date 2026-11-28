import { NotFoundError, isProviderSlug, type ProviderSlug } from '@ai-brands/shared';
import type { ProvidersRepo, UsageRepo } from '@ai-brands/db';
import { toIso, toIsoRequired, toNumber } from '../dates.js';

export function createProvidersService(providers: ProvidersRepo, usage: UsageRepo) {
  return {
    async list() {
      const rows = await providers.list();
      return {
        items: rows.map((row) => ({
          id: row.id,
          slug: row.slug as ProviderSlug,
          displayName: row.displayName,
          enabled: row.enabled,
          createdAt: toIsoRequired(row.createdAt),
          updatedAt: toIsoRequired(row.updatedAt),
        })),
      };
    },

    async setEnabled(slug: string, enabled: boolean) {
      if (!isProviderSlug(slug)) {
        throw new NotFoundError('Provider not found');
      }
      const row = await providers.setEnabled(slug, enabled);
      if (!row) {
        throw new NotFoundError('Provider not found');
      }
      return {
        id: row.id,
        slug: row.slug as ProviderSlug,
        displayName: row.displayName,
        enabled: row.enabled,
        createdAt: toIsoRequired(row.createdAt),
        updatedAt: toIsoRequired(row.updatedAt),
      };
    },

    async usage(provider?: string) {
      const slug = provider && isProviderSlug(provider) ? provider : undefined;
      if (provider && !slug) {
        throw new NotFoundError('Provider not found');
      }
      const rows = await usage.listByProvider(slug);
      return {
        items: rows.map((row) => ({
          runId: row.runId,
          provider: row.provider as ProviderSlug,
          runStatus: row.runStatus,
          runStartedAt: toIso(row.runStartedAt),
          tokens: row.tokens,
          searchCalls: row.searchCalls,
          costUsd: toNumber(row.costUsd),
          answerCount: row.answerCount,
          successCount: row.successCount,
          failureCount: row.failureCount,
          updatedAt: toIsoRequired(row.updatedAt),
        })),
      };
    },
  };
}

export type ProvidersService = ReturnType<typeof createProvidersService>;
