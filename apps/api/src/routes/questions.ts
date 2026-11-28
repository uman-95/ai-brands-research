import { Router } from 'express';
import type { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import {
  createQuestionSchema,
  errorResponseSchema,
  idParamSchema,
  questionListSchema,
  questionSchema,
  seedQuestionsResponseSchema,
  updateQuestionSchema,
} from '@ai-brands/shared';
import { validateBody, validateParams } from '../middleware/validate.js';
import type { createQuestionsController } from '../controllers/questions-controller.js';

export function questionsRoutes(
  registry: OpenAPIRegistry,
  controller: ReturnType<typeof createQuestionsController>,
): Router {
  registry.registerPath({
    method: 'get',
    path: '/questions',
    tags: ['Questions'],
    responses: { 200: { description: 'List questions', content: { 'application/json': { schema: questionListSchema } } } },
  });
  registry.registerPath({
    method: 'post',
    path: '/questions',
    tags: ['Questions'],
    request: { body: { content: { 'application/json': { schema: createQuestionSchema } } } },
    responses: {
      201: { description: 'Created', content: { 'application/json': { schema: questionSchema } } },
      409: { description: 'Conflict', content: { 'application/json': { schema: errorResponseSchema } } },
    },
  });
  registry.registerPath({
    method: 'patch',
    path: '/questions/{id}',
    tags: ['Questions'],
    request: {
      params: idParamSchema,
      body: { content: { 'application/json': { schema: updateQuestionSchema } } },
    },
    responses: { 200: { description: 'Updated', content: { 'application/json': { schema: questionSchema } } } },
  });
  registry.registerPath({
    method: 'delete',
    path: '/questions/{id}',
    tags: ['Questions'],
    request: { params: idParamSchema },
    responses: { 204: { description: 'Deleted' } },
  });
  registry.registerPath({
    method: 'post',
    path: '/questions/seed',
    tags: ['Questions'],
    responses: {
      200: { description: 'Seeded', content: { 'application/json': { schema: seedQuestionsResponseSchema } } },
    },
  });

  const router = Router();
  router.get('/', (req, res, next) => void controller.list(req, res).catch(next));
  router.post('/', validateBody(createQuestionSchema), (req, res, next) =>
    void controller.create(req, res).catch(next),
  );
  router.post('/seed', (req, res, next) => void controller.seed(req, res).catch(next));
  router.patch('/:id', validateParams(idParamSchema), validateBody(updateQuestionSchema), (req, res, next) =>
    void controller.update(req, res).catch(next),
  );
  router.delete('/:id', validateParams(idParamSchema), (req, res, next) =>
    void controller.remove(req, res).catch(next),
  );
  return router;
}
