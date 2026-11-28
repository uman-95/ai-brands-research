import { eq } from 'drizzle-orm';
import type { ProviderSlug } from '@ai-brands/shared';
import type { Database } from '../client.js';
import { aiProviders } from '../schema.js';

export type AiProviderRow = typeof aiProviders.$inferSelect;

export function createProvidersRepo(db: Database) {
  return {
    async list(): Promise<AiProviderRow[]> {
      return db.select().from(aiProviders).orderBy(aiProviders.id);
    },

    async getBySlug(slug: ProviderSlug): Promise<AiProviderRow | undefined> {
      const rows = await db.select().from(aiProviders).where(eq(aiProviders.slug, slug)).limit(1);
      return rows[0];
    },

    async setEnabled(slug: ProviderSlug, enabled: boolean): Promise<AiProviderRow | undefined> {
      const rows = await db
        .update(aiProviders)
        .set({ enabled, updatedAt: new Date() })
        .where(eq(aiProviders.slug, slug))
        .returning();
      return rows[0];
    },

    async listEnabledSlugs(): Promise<ProviderSlug[]> {
      const rows = await db
        .select({ slug: aiProviders.slug })
        .from(aiProviders)
        .where(eq(aiProviders.enabled, true));
      return rows.map((row) => row.slug as ProviderSlug);
    },
  };
}

export type ProvidersRepo = ReturnType<typeof createProvidersRepo>;
