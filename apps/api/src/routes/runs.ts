import { Router } from 'express';
import type { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { createRunResponseSchema, idParamSchema, runListSchema, runSchema } from '@ai-brands/shared';
import { validateParams } from '../middleware/validate.js';
import type { createRunsController } from '../controllers/runs-controller.js';

export function runsRoutes(
  registry: OpenAPIRegistry,
  controller: ReturnType<typeof createRunsController>,
): Router {
  registry.registerPath({
    method: 'get',
    path: '/runs',
    tags: ['Runs'],
    responses: { 200: { description: 'List runs', content: { 'application/json': { schema: runListSchema } } } },
  });
  registry.registerPath({
    method: 'post',
    path: '/runs',
    tags: ['Runs'],
    responses: { 201: { description: 'Started', content: { 'application/json': { schema: createRunResponseSchema } } } },
  });
  registry.registerPath({
    method: 'get',
    path: '/runs/{id}',
    tags: ['Runs'],
    request: { params: idParamSchema },
    responses: { 200: { description: 'Run status', content: { 'application/json': { schema: runSchema } } } },
  });

  const router = Router();
  router.get('/', (req, res, next) => void controller.list(req, res).catch(next));
  router.post('/', (req, res, next) => void controller.start(req, res).catch(next));
  router.get('/:id', validateParams(idParamSchema), (req, res, next) =>
    void controller.get(req, res).catch(next),
  );
  return router;
}
