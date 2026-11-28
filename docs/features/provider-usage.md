# Provider token usage

## Intent

Show how many tokens (and related usage) each AI provider consumed on each run.

## Behavior

- Table `run_provider_usage` is unique on `(run_id, provider)`.
- On a successful, non-conflicting answer insert the worker adds `tokens`, `search_calls`, `cost_usd`, and `answer_count`.
- Permanent/transient failures increment `failure_count` only.
- Replays that hit the answers unique constraint do not change this table.
- `GET /providers/usage` joins usage to run status/start time.
- The Providers page renders a usage table under every provider.

## Endpoints / jobs

- `GET /providers/usage?provider=`
- Updated by provider workers after idempotent answer insert

## Verify

1. Complete a run with OpenAI and Gemini enabled.
2. `GET http://localhost:3001/providers/usage` returns one row per provider per run.
3. `/providers` lists those rows under each provider card.
