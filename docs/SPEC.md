# AI Visibility Tracker — Spec

Read this file before planning any feature. If a change would violate a rule here, update this spec in the same change and say why.

## Purpose

Measure how visible brands are in AI-generated answers to real buyer questions.

Each daily run asks a large question set (~10k) to web-search-enabled models (ChatGPT, Gemini, Perplexity, Claude), stores the natural-language answers and API-provided citations, then extracts brand mentions for reporting.
For now, we will use just 10 questions for proof of concept

## System shape

Monorepo (pnpm):

| Package | Role |
|---|---|
| `apps/api` | Express + TypeScript HTTP API. The only backend the web app may call. |
| `apps/worker` | BullMQ workers. One queue per provider. Runs provider calls, persistence, mention extraction. |
| `apps/web` | Next.js App Router. Reads/writes only through `apps/api`. |
| `packages/shared` | Zod schemas, types, validated env (`packages/shared/env`), `AIProvider` contract. |

Data and jobs:

- Postgres on Supabase, accessed **only** via Drizzle from `apps/api` and `apps/worker`.
- Redis + BullMQ, one queue per provider. Concurrency and rate limits come from config.
- Observability: Sentry, pino. Tests: Vitest. API docs: zod-to-openapi (Swagger).

## Hard constraints

1. Never query Supabase (or Drizzle) from the browser or Next.js. `apps/web` calls `apps/api` only.
2. Never hardcode API keys. Load secrets through validated env in `packages/shared/env`.
3. Store the model's answer to the natural question as-is. Citations come from provider API response fields, never parsed from model text.
4. Every job is idempotent on `(run_id, question_id, provider)`. Replays must not double-write answers, citations, or usage.
5. TypeScript strict, no `any`. All external input validated with Zod.

## Domain model

- **Question** — a buyer question in the daily set.
- **Run** — one execution of the question set (typically daily). Tracks status, budget (cost/calls), and pause/resume.
- **Answer** — one provider's response to one question in one run. Unique on `(run_id, question_id, provider)`.
- **Citation** — structured source from the provider API (url, title, and whatever fields the adapter mapped). Owned by an answer.
- **Brand mention** — a brand extracted from answer text after the answer is stored. Extraction is a separate step from citation capture.
- **Provider config** — `ai_providers` rows (`openai`, `gemini`, `claude`, `perplexity`) with an `enabled` flag. Runs enqueue jobs only for enabled providers. Claude and Perplexity are registered but disabled in the PoC.
- **Usage** — tokens, searchCalls, costUsd, modelVersion stored with each answer. Per-run totals live in `run_provider_usage` (`tokens`, `search_calls`, `cost_usd`, `answer_count`, success/failure counts), upserted only when an answer insert succeeds so replays do not double-count.

## Provider contract

Each adapter implements `AIProvider` from `packages/shared`.

Adding a provider is one new adapter file plus one registry entry. No `if (provider === ...)` outside the registry.

Every successful call returns:

- natural-language answer text
- citations (from API fields)
- usage (`tokens`, `searchCalls`, `costUsd`)
- `modelVersion`
- `rawResponse`

Map provider failures to:

- `RateLimitError` — retry with backoff
- `TransientError` — retry with backoff
- `PermanentError` — do not retry

Tests for adapters use recorded fixtures, never live API calls.

## Runs and queues

- One BullMQ queue per provider.
- Before each provider call, check the run budget. If exceeded, pause the run; do not enqueue more work for it.
- Retry only `RateLimitError` / `TransientError`, exponential backoff.
- Alert on failure **rate** per provider, not on each individual failure.
- Idempotent write path: insert answer keyed by `(run_id, question_id, provider)`; conflict means the job already succeeded.

## API layering

`route → Zod validator → controller → service → repository`

- Controllers parse the request, call a service, shape the response.
- Services hold business logic. No SQL, no `req`/`res`.
- Repositories are the only layer that touches Drizzle.
- Errors: throw `AppError` subclasses; one central error middleware.
- Every route gets an OpenAPI definition derived from its Zod schema.

## Web app

- No database access, no provider keys, no Supabase client.
- Typed clients and Zod schemas from `packages/shared`.
- Prefer Server Components; Client Components only for interactivity.

## Definition of done

A feature is done when:

1. `pnpm typecheck`, `pnpm lint`, and `pnpm test` pass.
2. Swagger is updated (zod-to-openapi from the route schemas).
3. `docs/features/<name>.md` is written (intent, behavior, endpoints/jobs, how to verify).
