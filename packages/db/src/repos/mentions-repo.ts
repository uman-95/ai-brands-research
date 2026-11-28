import { eq } from 'drizzle-orm';
import type { Database } from '../client.js';
import { brandMentions } from '../schema.js';

export type MentionInput = {
  brandName: string;
  rank: number;
  startIndex: number | null;
  endIndex: number | null;
};

export function createMentionsRepo(db: Database) {
  return {
    async replaceForAnswer(answerId: number, items: MentionInput[]): Promise<void> {
      await db.delete(brandMentions).where(eq(brandMentions.answerId, answerId));
      if (items.length === 0) {
        return;
      }
      await db.insert(brandMentions).values(
        items.map((item) => ({
          answerId,
          brandName: item.brandName,
          rank: item.rank,
          startIndex: item.startIndex,
          endIndex: item.endIndex,
        })),
      );
    },
  };
}

export type MentionsRepo = ReturnType<typeof createMentionsRepo>;
