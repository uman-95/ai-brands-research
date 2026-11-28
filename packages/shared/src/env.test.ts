import { afterEach, describe, expect, it } from 'vitest';
import { getEnv, resetEnvCache } from './env.js';

describe('getEnv', () => {
  afterEach(() => {
    resetEnvCache();
  });

  it('maps OPEN_API_KEY to OPENAI_API_KEY', () => {
    const previous = { ...process.env };
    process.env.DATABASE_URL = 'postgresql://localhost/test';
    process.env.REDIS_URL = 'redis://127.0.0.1:6379';
    delete process.env.OPENAI_API_KEY;
    process.env.OPEN_API_KEY = 'sk-test';
    process.env.OPEN_API_MODEL = 'gpt-4o-mini';
    process.env.GEMINI_API_KEY = 'gem-test';
    resetEnvCache();

    const env = getEnv();
    expect(env.OPENAI_API_KEY).toBe('sk-test');
    expect(env.OPENAI_MODEL).toBe('gpt-4o-mini');

    process.env = previous;
  });
});
