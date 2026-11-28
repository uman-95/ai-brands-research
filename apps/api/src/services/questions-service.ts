import OpenAI from 'openai';
import { ConflictError, NotFoundError } from '@ai-brands/shared';
import type { QuestionsRepo } from '@ai-brands/db';
import { toIsoRequired } from '../dates.js';
import { generateQuestionTexts } from './generate-questions.js';

export function createQuestionsService(questions: QuestionsRepo, openai: OpenAI, model: string) {
  return {
    async list() {
      const rows = await questions.list();
      return { items: rows.map(mapQuestion) };
    },

    async create(text: string) {
      try {
        const row = await questions.create(text);
        return mapQuestion(row);
      } catch (error) {
        if (isUniqueViolation(error)) {
          throw new ConflictError('Question already exists');
        }
        throw error;
      }
    },

    async update(id: number, text: string) {
      const row = await questions.update(id, text);
      if (!row) {
        throw new NotFoundError('Question not found');
      }
      return mapQuestion(row);
    },

    async remove(id: number) {
      const removed = await questions.remove(id);
      if (!removed) {
        throw new NotFoundError('Question not found');
      }
    },

    async seed() {
      const existing = await questions.list();
      if (existing.length >= 10) {
        return { inserted: 0, skipped: existing.length, questions: existing.map(mapQuestion) };
      }
      const texts = await generateQuestionTexts(openai, model);
      const inserted = await questions.insertIgnore(texts);
      const after = await questions.list();
      return {
        inserted,
        skipped: texts.length - inserted,
        questions: after.map(mapQuestion),
      };
    },
  };
}

export type QuestionsService = ReturnType<typeof createQuestionsService>;

function mapQuestion(row: { id: number; text: string; createdAt: Date; updatedAt: Date }) {
  return {
    id: row.id,
    text: row.text,
    createdAt: toIsoRequired(row.createdAt),
    updatedAt: toIsoRequired(row.updatedAt),
  };
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === '23505';
}
