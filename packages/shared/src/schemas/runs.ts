import { z } from './zod.js';

export const runStatusSchema = z.enum([
  'pending',
  'running',
  'paused',
  'completed',
  'failed',
]);

export const runSchema = z
  .object({
    id: z.number().int(),
    status: runStatusSchema,
    budgetUsd: z.number(),
    spentUsd: z.number(),
    pauseReason: z.string().nullable(),
    startedAt: z.string().nullable(),
    finishedAt: z.string().nullable(),
    createdAt: z.string(),
    jobCounts: z.object({
      total: z.number().int(),
      completed: z.number().int(),
      failed: z.number().int(),
      pending: z.number().int(),
    }),
  })
  .openapi('Run');

export const runListSchema = z
  .object({
    items: z.array(runSchema),
  })
  .openapi('RunList');

export const createRunResponseSchema = runSchema.openapi('CreateRunResponse');

export type Run = z.infer<typeof runSchema>;
