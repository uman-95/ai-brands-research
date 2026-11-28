import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
};

export const questions = pgTable(
  'questions',
  {
    id: bigint('id', { mode: 'number' }).generatedAlwaysAsIdentity().primaryKey(),
    text: text('text').notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex('questions_text_uidx').on(table.text),
    index('questions_created_at_idx').on(table.createdAt),
  ],
);

export const aiProviders = pgTable(
  'ai_providers',
  {
    id: bigint('id', { mode: 'number' }).generatedAlwaysAsIdentity().primaryKey(),
    slug: text('slug').notNull(),
    displayName: text('display_name').notNull(),
    enabled: boolean('enabled').notNull().default(false),
    ...timestamps,
  },
  (table) => [
    uniqueIndex('ai_providers_slug_uidx').on(table.slug),
    check(
      'ai_providers_slug_check',
      sql`${table.slug} in ('openai', 'gemini', 'claude', 'perplexity')`,
    ),
  ],
);

export const runs = pgTable(
  'runs',
  {
    id: bigint('id', { mode: 'number' }).generatedAlwaysAsIdentity().primaryKey(),
    status: text('status').notNull().default('pending'),
    budgetUsd: numeric('budget_usd', { precision: 12, scale: 6 }).notNull(),
    spentUsd: numeric('spent_usd', { precision: 12, scale: 6 }).notNull().default('0'),
    pauseReason: text('pause_reason'),
    startedAt: timestamp('started_at', { withTimezone: true }),
    finishedAt: timestamp('finished_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'runs_status_check',
      sql`${table.status} in ('pending', 'running', 'paused', 'completed', 'failed')`,
    ),
    index('runs_status_created_idx').on(table.status, table.createdAt),
    index('runs_active_created_idx')
      .on(table.createdAt)
      .where(sql`${table.status} in ('pending', 'running')`),
  ],
);

export const answers = pgTable(
  'answers',
  {
    id: bigint('id', { mode: 'number' }).generatedAlwaysAsIdentity().primaryKey(),
    runId: bigint('run_id', { mode: 'number' })
      .notNull()
      .references(() => runs.id, { onDelete: 'cascade' }),
    questionId: bigint('question_id', { mode: 'number' })
      .notNull()
      .references(() => questions.id, { onDelete: 'restrict' }),
    provider: text('provider').notNull(),
    answerText: text('answer_text').notNull(),
    modelVersion: text('model_version').notNull(),
    tokens: integer('tokens').notNull().default(0),
    searchCalls: integer('search_calls').notNull().default(0),
    costUsd: numeric('cost_usd', { precision: 12, scale: 6 }).notNull().default('0'),
    rawResponse: jsonb('raw_response').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('answers_run_question_provider_uidx').on(
      table.runId,
      table.questionId,
      table.provider,
    ),
    index('answers_provider_created_idx').on(table.provider, table.createdAt),
    index('answers_question_id_idx').on(table.questionId),
    check(
      'answers_provider_check',
      sql`${table.provider} in ('openai', 'gemini', 'claude', 'perplexity')`,
    ),
  ],
);

export const citations = pgTable(
  'citations',
  {
    id: bigint('id', { mode: 'number' }).generatedAlwaysAsIdentity().primaryKey(),
    answerId: bigint('answer_id', { mode: 'number' })
      .notNull()
      .references(() => answers.id, { onDelete: 'cascade' }),
    url: text('url').notNull(),
    title: text('title').notNull().default(''),
    startIndex: integer('start_index'),
    endIndex: integer('end_index'),
  },
  (table) => [index('citations_answer_id_idx').on(table.answerId)],
);

export const brandMentions = pgTable(
  'brand_mentions',
  {
    id: bigint('id', { mode: 'number' }).generatedAlwaysAsIdentity().primaryKey(),
    answerId: bigint('answer_id', { mode: 'number' })
      .notNull()
      .references(() => answers.id, { onDelete: 'cascade' }),
    brandName: text('brand_name').notNull(),
    rank: integer('rank').notNull(),
    startIndex: integer('start_index'),
    endIndex: integer('end_index'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('brand_mentions_answer_id_idx').on(table.answerId),
    uniqueIndex('brand_mentions_answer_rank_uidx').on(table.answerId, table.rank),
  ],
);

export const runProviderUsage = pgTable(
  'run_provider_usage',
  {
    id: bigint('id', { mode: 'number' }).generatedAlwaysAsIdentity().primaryKey(),
    runId: bigint('run_id', { mode: 'number' })
      .notNull()
      .references(() => runs.id, { onDelete: 'cascade' }),
    provider: text('provider').notNull(),
    tokens: integer('tokens').notNull().default(0),
    searchCalls: integer('search_calls').notNull().default(0),
    costUsd: numeric('cost_usd', { precision: 12, scale: 6 }).notNull().default('0'),
    answerCount: integer('answer_count').notNull().default(0),
    successCount: integer('success_count').notNull().default(0),
    failureCount: integer('failure_count').notNull().default(0),
    alertSent: boolean('alert_sent').notNull().default(false),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('run_provider_usage_run_provider_uidx').on(table.runId, table.provider),
    index('run_provider_usage_provider_idx').on(table.provider),
    index('run_provider_usage_run_id_idx').on(table.runId),
    check(
      'run_provider_usage_provider_check',
      sql`${table.provider} in ('openai', 'gemini', 'claude', 'perplexity')`,
    ),
  ],
);

export const schema = {
  questions,
  aiProviders,
  runs,
  answers,
  citations,
  brandMentions,
  runProviderUsage,
};
