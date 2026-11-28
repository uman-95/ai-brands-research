import { z } from './zod.js';
import { providerSlugSchema } from './common.js';

export const analyticsQuerySchema = z
  .object({
    provider: providerSlugSchema.optional(),
    from: z.string().datetime({ offset: true }).optional(),
    to: z.string().datetime({ offset: true }).optional(),
  })
  .openapi('AnalyticsQuery');

export const analyticsRowSchema = z
  .object({
    runId: z.number().int(),
    questionId: z.number().int(),
    questionText: z.string(),
    provider: providerSlugSchema,
    brandName: z.string(),
    rank: z.number().int(),
    date: z.string(),
    citations: z.array(
      z.object({
        url: z.string(),
        title: z.string(),
      }),
    ),
  })
  .openapi('AnalyticsRow');

export const analyticsListSchema = z
  .object({
    items: z.array(analyticsRowSchema),
  })
  .openapi('AnalyticsList');

export type AnalyticsRow = z.infer<typeof analyticsRowSchema>;
