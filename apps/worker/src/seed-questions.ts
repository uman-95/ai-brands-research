import OpenAI from 'openai';
import { getEnv } from '@ai-brands/shared/env';
import { createQuestionsRepo, getDb, loadRootEnv } from '@ai-brands/db';
import { generateQuestionTexts } from './seed/generate-questions.js';
import { logger } from './logger.js';

loadRootEnv();
const env = getEnv();
const db = await getDb(env.DATABASE_URL);
const questions = createQuestionsRepo(db);
const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });

const existing = await questions.list();
if (existing.length >= 10) {
  logger.info({ count: existing.length }, 'questions already seeded');
  process.exit(0);
}

const texts = await generateQuestionTexts(openai, env.OPENAI_MODEL);
const inserted = await questions.insertIgnore(texts);
logger.info({ inserted, requested: texts.length }, 'seeded questions');
process.exit(0);
