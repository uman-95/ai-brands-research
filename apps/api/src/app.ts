import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';
import cors from 'cors';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import type { Queue } from 'bullmq';
import type { Env, ProviderJobData, ProviderSlug } from '@ai-brands/shared';
import {
  errorResponseSchema,
  providerSchema,
  questionSchema,
  runSchema,
  analyticsRowSchema,
  providerUsageRowSchema,
} from '@ai-brands/shared';
import { logger } from './logger.js';
import { errorMiddleware } from './middleware/error.js';
import { requireAdmin } from './middleware/admin.js';
import { buildOpenApiDocument } from './openapi.js';
import { questionsRoutes } from './routes/questions.js';
import { providersRoutes } from './routes/providers.js';
import { runsRoutes } from './routes/runs.js';
import { analyticsRoutes } from './routes/analytics.js';
import type { createQuestionsController } from './controllers/questions-controller.js';
import type { createProvidersController } from './controllers/providers-controller.js';
import type { createRunsController } from './controllers/runs-controller.js';
import type { createAnalyticsController } from './controllers/analytics-controller.js';

export function createApp(options: {
  env: Env;
  queues: Map<ProviderSlug, Queue<ProviderJobData>>;
  questions: ReturnType<typeof createQuestionsController>;
  providers: ReturnType<typeof createProvidersController>;
  runs: ReturnType<typeof createRunsController>;
  analytics: ReturnType<typeof createAnalyticsController>;
}) {
  const app = express();
  app.use(cors({ origin: options.env.WEB_ORIGIN }));
  app.use(express.json({ limit: '1mb' }));
  app.use((req, res, next) => {
    const started = Date.now();
    res.on('finish', () => {
      logger.info({ method: req.method, url: req.url, status: res.statusCode, ms: Date.now() - started }, 'request');
    });
    next();
  });

  const registry = new OpenAPIRegistry();
  registry.register('Question', questionSchema);
  registry.register('AiProvider', providerSchema);
  registry.register('Run', runSchema);
  registry.register('AnalyticsRow', analyticsRowSchema);
  registry.register('ProviderRunUsage', providerUsageRowSchema);
  registry.register('ErrorResponse', errorResponseSchema);

  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });
  app.use('/questions', questionsRoutes(registry, options.questions));
  app.use('/providers', providersRoutes(registry, options.providers));
  app.use('/runs', runsRoutes(registry, options.runs));
  app.use('/analytics', analyticsRoutes(registry, options.analytics));

  const document = buildOpenApiDocument(registry);
  app.get('/openapi.json', (_req, res) => {
    res.json(document);
  });
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(document));

  const serverAdapter = new ExpressAdapter();
  serverAdapter.setBasePath('/admin/queues');
  createBullBoard({
    queues: [...options.queues.values()].map((queue) => new BullMQAdapter(queue)),
    serverAdapter,
  });
  app.use('/admin/queues', requireAdmin(options.env.ADMIN_TOKEN), serverAdapter.getRouter());

  app.use(errorMiddleware);
  return app;
}
