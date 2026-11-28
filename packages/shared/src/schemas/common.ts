import { providerSlugs } from '../providers/types.js';
import { z } from './zod.js';

export const providerSlugSchema = z.enum(providerSlugs).openapi('ProviderSlug');

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const errorResponseSchema = z
  .object({
    error: z.object({
      code: z.string(),
      message: z.string(),
    }),
  })
  .openapi('ErrorResponse');
