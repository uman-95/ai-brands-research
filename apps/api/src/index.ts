import OpenAI from 'openai';
import { Redis } from 'ioredis';
import * as Sentry from '@sentry/node';
import { getEnv } from '@ai-brands/shared/env';
import {
  createAnalyticsRepo,
  createProvidersRepo,
  createQuestionsRepo,
  createRunsRepo,
  createUsageRepo,
  getDb,
  loadRootEnv,
} from '@ai-brands/db';
import { createApp } from './app.js';
import { createQuestionsController } from './controllers/questions-controller.js';
import { createProvidersController } from './controllers/providers-controller.js';
import { createRunsController } from './controllers/runs-controller.js';
import { createAnalyticsController } from './controllers/analytics-controller.js';
import { createQuestionsService } from './services/questions-service.js';
import { createProvidersService } from './services/providers-service.js';
import { createRunsService } from './services/runs-service.js';
import { createAnalyticsService } from './services/analytics-service.js';
import { createProviderQueues } from './queues.js';
import { logger } from './logger.js';

loadRootEnv();

const env = getEnv();
if (env.SENTRY_DSN) {
  Sentry.init({ dsn: env.SENTRY_DSN, tracesSampleRate: 0.1 });
}

const db = await getDb(env.DATABASE_URL);
const redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
const queues = createProviderQueues(redis);
const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });

const questionsRepo = createQuestionsRepo(db);
const providersRepo = createProvidersRepo(db);
const runsRepo = createRunsRepo(db);
const usageRepo = createUsageRepo(db);
const analyticsRepo = createAnalyticsRepo(db);

const app = createApp({
  env,
  queues,
  questions: createQuestionsController(createQuestionsService(questionsRepo, openai, env.OPENAI_MODEL)),
  providers: createProvidersController(createProvidersService(providersRepo, usageRepo)),
  runs: createRunsController(
    createRunsService({
      runs: runsRepo,
      questions: questionsRepo,
      providers: providersRepo,
      usage: usageRepo,
      queues,
      budgetUsd: env.RUN_BUDGET_USD,
    }),
  ),
  analytics: createAnalyticsController(createAnalyticsService(analyticsRepo)),
});

app.listen(env.API_PORT, () => {
  logger.info({ port: env.API_PORT }, 'api listening');
});
