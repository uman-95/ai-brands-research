CREATE TABLE "questions" (
  "id" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "text" text NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE UNIQUE INDEX "questions_text_uidx" ON "questions" ("text");
--> statement-breakpoint
CREATE INDEX "questions_created_at_idx" ON "questions" ("created_at");
--> statement-breakpoint
CREATE TABLE "ai_providers" (
  "id" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "slug" text NOT NULL,
  "display_name" text NOT NULL,
  "enabled" boolean NOT NULL DEFAULT false,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "ai_providers_slug_check" CHECK ("slug" in ('openai', 'gemini', 'claude', 'perplexity'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX "ai_providers_slug_uidx" ON "ai_providers" ("slug");
--> statement-breakpoint
CREATE TABLE "runs" (
  "id" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "status" text NOT NULL DEFAULT 'pending',
  "budget_usd" numeric(12, 6) NOT NULL,
  "spent_usd" numeric(12, 6) NOT NULL DEFAULT '0',
  "pause_reason" text,
  "started_at" timestamptz,
  "finished_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "runs_status_check" CHECK ("status" in ('pending', 'running', 'paused', 'completed', 'failed'))
);
--> statement-breakpoint
CREATE INDEX "runs_status_created_idx" ON "runs" ("status", "created_at");
--> statement-breakpoint
CREATE INDEX "runs_active_created_idx" ON "runs" ("created_at") WHERE "status" in ('pending', 'running');
--> statement-breakpoint
CREATE TABLE "answers" (
  "id" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "run_id" bigint NOT NULL REFERENCES "runs"("id") ON DELETE cascade,
  "question_id" bigint NOT NULL REFERENCES "questions"("id") ON DELETE restrict,
  "provider" text NOT NULL,
  "answer_text" text NOT NULL,
  "model_version" text NOT NULL,
  "tokens" integer NOT NULL DEFAULT 0,
  "search_calls" integer NOT NULL DEFAULT 0,
  "cost_usd" numeric(12, 6) NOT NULL DEFAULT '0',
  "raw_response" jsonb NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "answers_provider_check" CHECK ("provider" in ('openai', 'gemini', 'claude', 'perplexity'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX "answers_run_question_provider_uidx" ON "answers" ("run_id", "question_id", "provider");
--> statement-breakpoint
CREATE INDEX "answers_provider_created_idx" ON "answers" ("provider", "created_at");
--> statement-breakpoint
CREATE INDEX "answers_question_id_idx" ON "answers" ("question_id");
--> statement-breakpoint
CREATE TABLE "citations" (
  "id" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "answer_id" bigint NOT NULL REFERENCES "answers"("id") ON DELETE cascade,
  "url" text NOT NULL,
  "title" text NOT NULL DEFAULT '',
  "start_index" integer,
  "end_index" integer
);
--> statement-breakpoint
CREATE INDEX "citations_answer_id_idx" ON "citations" ("answer_id");
--> statement-breakpoint
CREATE TABLE "brand_mentions" (
  "id" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "answer_id" bigint NOT NULL REFERENCES "answers"("id") ON DELETE cascade,
  "brand_name" text NOT NULL,
  "rank" integer NOT NULL,
  "start_index" integer,
  "end_index" integer,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX "brand_mentions_answer_id_idx" ON "brand_mentions" ("answer_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "brand_mentions_answer_rank_uidx" ON "brand_mentions" ("answer_id", "rank");
--> statement-breakpoint
CREATE TABLE "run_provider_usage" (
  "id" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "run_id" bigint NOT NULL REFERENCES "runs"("id") ON DELETE cascade,
  "provider" text NOT NULL,
  "tokens" integer NOT NULL DEFAULT 0,
  "search_calls" integer NOT NULL DEFAULT 0,
  "cost_usd" numeric(12, 6) NOT NULL DEFAULT '0',
  "answer_count" integer NOT NULL DEFAULT 0,
  "success_count" integer NOT NULL DEFAULT 0,
  "failure_count" integer NOT NULL DEFAULT 0,
  "alert_sent" boolean NOT NULL DEFAULT false,
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "run_provider_usage_provider_check" CHECK ("provider" in ('openai', 'gemini', 'claude', 'perplexity'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX "run_provider_usage_run_provider_uidx" ON "run_provider_usage" ("run_id", "provider");
--> statement-breakpoint
CREATE INDEX "run_provider_usage_provider_idx" ON "run_provider_usage" ("provider");
--> statement-breakpoint
CREATE INDEX "run_provider_usage_run_id_idx" ON "run_provider_usage" ("run_id");
--> statement-breakpoint
INSERT INTO "ai_providers" ("slug", "display_name", "enabled")
VALUES
  ('openai', 'OpenAI', true),
  ('gemini', 'Gemini', true),
  ('claude', 'Claude', false),
  ('perplexity', 'Perplexity', false);
--> statement-breakpoint
ALTER TABLE "questions" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "ai_providers" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "runs" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "answers" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "citations" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "brand_mentions" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "run_provider_usage" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
REVOKE ALL ON TABLE "questions" FROM anon, authenticated;
--> statement-breakpoint
REVOKE ALL ON TABLE "ai_providers" FROM anon, authenticated;
--> statement-breakpoint
REVOKE ALL ON TABLE "runs" FROM anon, authenticated;
--> statement-breakpoint
REVOKE ALL ON TABLE "answers" FROM anon, authenticated;
--> statement-breakpoint
REVOKE ALL ON TABLE "citations" FROM anon, authenticated;
--> statement-breakpoint
REVOKE ALL ON TABLE "brand_mentions" FROM anon, authenticated;
--> statement-breakpoint
REVOKE ALL ON TABLE "run_provider_usage" FROM anon, authenticated;
