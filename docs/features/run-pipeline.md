# Run pipeline

## Intent

Ask each enabled provider every question in a run, store answers and API citations, extract brand mentions, and roll up token usage per provider per run.

## Behavior

- `POST /runs` creates a run and enqueues `runId-questionId-provider` jobs on one BullMQ queue per provider (BullMQ custom ids cannot contain `:`).
- Mention extraction is queued as `extract-{answerId}` after an answer is stored. If an answer already exists but mentions were never extracted, the provider job re-enqueues extraction. On worker start, answers with no mention rows are backfilled onto `mention-extraction`.
- Workers skip the provider call if the answer already exists or if the run is over budget.
- Citations come from OpenAI `url_citation` annotations and Gemini `groundingChunks`, never from parsed answer text.
- Brand extraction is a follow-up job on `mention-extraction`.
- Successful answer inserts increment `run_provider_usage`. Conflicts do not.
- Failure **rate** per provider (not each failure) is sent to Sentry once per run.
- When every job has succeeded or permanently failed, the run is `completed` (or `failed` if none succeeded).
- Bull Board is at `/admin/queues` with `x-admin-token` or `?token=`.

## Endpoints / jobs

- `POST /runs`, `GET /runs`, `GET /runs/:id`
- Queues: `provider-openai`, `provider-gemini`, `provider-claude`, `provider-perplexity`, `mention-extraction`

## Verify

1. Enable OpenAI and Gemini. Seed questions. Click **Start run**.
2. Watch `/jobs` until the completion toast appears.
3. Open `http://localhost:3001/admin/queues?token=dev-admin`.
4. Confirm `answers`, `citations`, `brand_mentions`, and `run_provider_usage` rows for that `run_id`.
