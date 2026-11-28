import { eq } from 'drizzle-orm';
import type { Database } from '../client.js';
import { questions } from '../schema.js';

export type QuestionRow = typeof questions.$inferSelect;

export function createQuestionsRepo(db: Database) {
  return {
    async list(): Promise<QuestionRow[]> {
      return db.select().from(questions).orderBy(questions.id);
    },

    async getById(id: number): Promise<QuestionRow | undefined> {
      const rows = await db.select().from(questions).where(eq(questions.id, id)).limit(1);
      return rows[0];
    },

    async create(text: string): Promise<QuestionRow> {
      const rows = await db.insert(questions).values({ text }).returning();
      const row = rows[0];
      if (!row) {
        throw new Error('Failed to insert question');
      }
      return row;
    },

    async update(id: number, text: string): Promise<QuestionRow | undefined> {
      const rows = await db
        .update(questions)
        .set({ text, updatedAt: new Date() })
        .where(eq(questions.id, id))
        .returning();
      return rows[0];
    },

    async remove(id: number): Promise<boolean> {
      const rows = await db.delete(questions).where(eq(questions.id, id)).returning({ id: questions.id });
      return rows.length > 0;
    },

    async insertIgnore(texts: string[]): Promise<number> {
      if (texts.length === 0) {
        return 0;
      }
      const rows = await db
        .insert(questions)
        .values(texts.map((text) => ({ text })))
        .onConflictDoNothing({ target: questions.text })
        .returning({ id: questions.id });
      return rows.length;
    },
  };
}

export type QuestionsRepo = ReturnType<typeof createQuestionsRepo>;
