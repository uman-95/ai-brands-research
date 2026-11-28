import { z } from './zod.js';

export const questionSchema = z
  .object({
    id: z.number().int(),
    text: z.string(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .openapi('Question');

export const questionListSchema = z
  .object({
    items: z.array(questionSchema),
  })
  .openapi('QuestionList');

export const createQuestionSchema = z
  .object({
    text: z.string().trim().min(8).max(500),
  })
  .openapi('CreateQuestion');

export const updateQuestionSchema = createQuestionSchema.openapi('UpdateQuestion');

export const seedQuestionsResponseSchema = z
  .object({
    inserted: z.number().int().nonnegative(),
    skipped: z.number().int().nonnegative(),
    questions: z.array(questionSchema),
  })
  .openapi('SeedQuestionsResponse');

export type Question = z.infer<typeof questionSchema>;
