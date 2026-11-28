import { z } from './zod.js';
import { providerSlugSchema } from './common.js';

export const providerSchema = z
  .object({
    id: z.number().int(),
    slug: providerSlugSchema,
    displayName: z.string(),
    enabled: z.boolean(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .openapi('AiProvider');

export const providerListSchema = z
  .object({
    items: z.array(providerSchema),
  })
  .openapi('AiProviderList');

export const patchProviderSchema = z
  .object({
    enabled: z.boolean(),
  })
  .openapi('PatchAiProvider');

export const providerUsageRowSchema = z
  .object({
    runId: z.number().int(),
    provider: providerSlugSchema,
    runStatus: z.string(),
    runStartedAt: z.string().nullable(),
    tokens: z.number().int().nonnegative(),
    searchCalls: z.number().int().nonnegative(),
    costUsd: z.number().nonnegative(),
    answerCount: z.number().int().nonnegative(),
    successCount: z.number().int().nonnegative(),
    failureCount: z.number().int().nonnegative(),
    updatedAt: z.string(),
  })
  .openapi('ProviderRunUsage');

export const providerUsageListSchema = z
  .object({
    items: z.array(providerUsageRowSchema),
  })
  .openapi('ProviderRunUsageList');

export type AiProvider = z.infer<typeof providerSchema>;
export type ProviderRunUsage = z.infer<typeof providerUsageRowSchema>;
