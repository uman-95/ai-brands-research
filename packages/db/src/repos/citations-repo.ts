import type { ProviderCitation } from '@ai-brands/shared';
import type { Database } from '../client.js';
import { citations } from '../schema.js';

export function createCitationsRepo(db: Database) {
  return {
    async insertMany(answerId: number, items: ProviderCitation[]): Promise<void> {
      if (items.length === 0) {
        return;
      }
      await db.insert(citations).values(
        items.map((item) => ({
          answerId,
          url: item.url,
          title: item.title,
          startIndex: item.startIndex,
          endIndex: item.endIndex,
        })),
      );
    },
  };
}

export type CitationsRepo = ReturnType<typeof createCitationsRepo>;
