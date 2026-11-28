# AI Visibility Tracker

Daily job: ask ~10k buyer questions to ChatGPT, Gemini, Perplexity, Claude
(web-search-enabled APIs), store answers + citations, extract brand mentions.

## Stack
- Monorepo (pnpm): apps/api (Express+TS), apps/worker (BullMQ), apps/web (Next.js App Router), packages/shared (Zod schemas, types)
- Postgres on Supabase, accessed ONLY via Drizzle from api/worker
- Redis + BullMQ (one queue per provider)
- Sentry, pino logging, Vitest, zod-to-openapi (Swagger)

## Commands
- pnpm dev | pnpm test | pnpm lint | pnpm typecheck | pnpm db:migrate

## Hard rules
- Read docs/SPEC.md before planning any feature.
- Never query Supabase from the browser/Next.js. Web calls apps/api only.
- Never hardcode API keys; use validated env config (packages/shared/env).
- Provider answers: store natural-question answers; citations come from API
  response fields, never parsed from model text.
- Every job must be idempotent (unique run_id+question_id+provider).

## Definition of done
typecheck + lint + tests pass, Swagger updated, docs/features/<name>.md written.
