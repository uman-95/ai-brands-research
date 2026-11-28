# Dashboard

## Intent

Operate the PoC from a Next.js UI that talks only to `apps/api`.

## Behavior

- Sidebar, tables, cards, filters, and buttons follow the Free Admin Dashboard UI Kit (light purple Soft UI: `#6e39cb` brand, `#f4f5f9` page, white 218px sidebar, 8px cards).
- Sidebar: Analytics, Questions, Jobs, Providers.
- Questions: CRUD and Seed 10.
- Jobs: start a run, poll status, toast when a run completes.
- Providers: enable/disable each adapter. **Token usage per run** is listed under each provider (tokens, search calls, cost, answers, failures).
- Layout is responsive: drawer sidebar below `md`, stacked filters/forms, horizontally scrollable tables.
- Provider logos come from `@lobehub/icons` (OpenAI, Claude, Gemini, Perplexity). All other UI icons are Lucide.
- Provider labels always use brand capitalization (OpenAI, Gemini, Claude, Perplexity).
- Analytics KPIs: question catalog size, unique brands, batches today, total batches, spend today, total spend. Batch/spend “today” uses local start-of-day on `startedAt` (fallback `createdAt`) and `spentUsd` from `GET /runs`.
- Analytics listing groups each question+provider (per run). Columns: Que ID (tooltip: Question ID), Batch, Question, AI Platform, Brands, Date, Citation. Brands are rank-sorted outline chips with hashed text colors; rank is implied by order. Dates use moment (`1st Sep 2026 9 PM`).
- Listing search sits on the right of the filters row. It matches question text and brand names, debounce 300ms, minimum 2 characters; the search icon (and Enter) submit immediately.

## Endpoints / jobs

- `GET /analytics?provider=&from=&to=`
- `GET /questions`, `GET /runs` (Analytics KPIs)
- `GET /providers`, `PATCH /providers/:slug`, `GET /providers/usage`

## Verify

1. `pnpm dev` — web on :3000, API on :3001.
2. Seed questions, start a run, wait for the toast.
3. `/providers` shows per-run token totals grouped by provider.
4. `/analytics` filters by platform and date. Search (2+ characters) matches questions and brands.
5. Platform dropdown shows LobeHub icons and labels like OpenAI, not `openai`.
