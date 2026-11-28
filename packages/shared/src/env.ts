import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1).default('redis://127.0.0.1:6379'),
  API_PORT: z.coerce.number().int().positive().default(3001),
  WEB_ORIGIN: z.string().min(1).default('http://localhost:3000'),
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_MODEL: z.string().min(1).default('gpt-4o-mini'),
  GEMINI_API_KEY: z.string().min(1),
  GEMINI_MODEL: z.string().min(1).default('gemini-3.5-flash-lite'),
  SENTRY_DSN: z.string().optional(),
  RUN_BUDGET_USD: z.coerce.number().nonnegative().default(10),
  ADMIN_TOKEN: z.string().min(1).default('dev-admin'),
  PROVIDER_CONCURRENCY: z.coerce.number().int().positive().default(2),
  FAILURE_RATE_THRESHOLD: z.coerce.number().min(0).max(1).default(0.2),
  FAILURE_RATE_MIN_ATTEMPTS: z.coerce.number().int().positive().default(5),
});

export type Env = z.infer<typeof envSchema>;

function normalize(source: NodeJS.ProcessEnv): Record<string, string | undefined> {
  return {
    ...source,
    OPENAI_API_KEY: source.OPENAI_API_KEY ?? source.OPEN_API_KEY,
    OPENAI_MODEL: source.OPENAI_MODEL ?? source.OPEN_API_MODEL ?? 'gpt-4o-mini',
  };
}

let cached: Env | undefined;

export function getEnv(): Env {
  if (!cached) {
    cached = envSchema.parse(normalize(process.env));
  }
  return cached;
}

export function resetEnvCache(): void {
  cached = undefined;
}
