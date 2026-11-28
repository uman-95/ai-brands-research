import { Router } from 'express';
import type { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import {
  errorResponseSchema,
  patchProviderSchema,
  providerListSchema,
  providerSchema,
  providerSlugSchema,
  providerUsageListSchema,
} from '@ai-brands/shared';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.js';
import type { createProvidersController } from '../controllers/providers-controller.js';

const slugParams = z.object({ slug: providerSlugSchema });
const usageQuery = z.object({ provider: providerSlugSchema.optional() });

export function providersRoutes(
  registry: OpenAPIRegistry,
  controller: ReturnType<typeof createProvidersController>,
): Router {
  registry.registerPath({
    method: 'get',
    path: '/providers',
    tags: ['Providers'],
    responses: { 200: { description: 'List providers', content: { 'application/json': { schema: providerListSchema } } } },
  });
  registry.registerPath({
    method: 'get',
    path: '/providers/usage',
    tags: ['Providers'],
    request: { query: usageQuery },
    responses: {
      200: { description: 'Token usage per run per provider', content: { 'application/json': { schema: providerUsageListSchema } } },
    },
  });
  registry.registerPath({
    method: 'patch',
    path: '/providers/{slug}',
    tags: ['Providers'],
    request: {
      params: slugParams,
      body: { content: { 'application/json': { schema: patchProviderSchema } } },
    },
    responses: {
      200: { description: 'Updated', content: { 'application/json': { schema: providerSchema } } },
      404: { description: 'Not found', content: { 'application/json': { schema: errorResponseSchema } } },
    },
  });

  const router = Router();
  router.get('/', (req, res, next) => void controller.list(req, res).catch(next));
  router.get('/usage', validateQuery(usageQuery), (req, res, next) =>
    void controller.usage(req, res).catch(next),
  );
  router.patch('/:slug', validateParams(slugParams), validateBody(patchProviderSchema), (req, res, next) =>
    void controller.patch(req, res).catch(next),
  );
  return router;
}
