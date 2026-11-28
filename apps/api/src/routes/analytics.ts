import { Router } from 'express';
import type { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { analyticsListSchema, analyticsQuerySchema } from '@ai-brands/shared';
import { validateQuery } from '../middleware/validate.js';
import type { createAnalyticsController } from '../controllers/analytics-controller.js';

export function analyticsRoutes(
  registry: OpenAPIRegistry,
  controller: ReturnType<typeof createAnalyticsController>,
): Router {
  registry.registerPath({
    method: 'get',
    path: '/analytics',
    tags: ['Analytics'],
    request: { query: analyticsQuerySchema },
    responses: { 200: { description: 'Brand mentions', content: { 'application/json': { schema: analyticsListSchema } } } },
  });

  const router = Router();
  router.get('/', validateQuery(analyticsQuerySchema), (req, res, next) =>
    void controller.list(req, res).catch(next),
  );
  return router;
}
