# Dashboard

## Intent

Operate the PoC from a Next.js UI that talks only to `apps/api`.

## Behavior

- Sidebar: Analytics, Questions, Jobs, Providers.
- Questions: CRUD and Seed 10.
- Jobs: start a run, poll status, toast when a run completes.
- Providers: enable/disable each adapter. **Token usage per run** is listed under each provider (tokens, search calls, cost, answers, failures).
- Analytics: brand, question, provider, date, rank, citation, run id, with provider and date filters.

## Endpoints / jobs

- `GET /analytics?provider=&from=&to=`
- `GET /providers`, `PATCH /providers/:slug`, `GET /providers/usage`

## Verify

1. `pnpm dev` — web on :3000, API on :3001.
2. Seed questions, start a run, wait for the toast.
3. `/providers` shows per-run token totals grouped by provider.
4. `/analytics` filters by provider and date.
