# Question seeding

## Intent

Load ten buyer-research questions so the PoC can run without a 10k corpus.

## Behavior

- `POST /questions/seed` and `pnpm seed:questions` call OpenAI with a JSON schema and insert ten unique question texts.
- Inserts use `ON CONFLICT (text) DO NOTHING`. If ten or more questions already exist, the seed is a no-op.
- Manual CRUD is available at `/questions`.

## Endpoints / jobs

- `GET/POST /questions`, `PATCH/DELETE /questions/:id`, `POST /questions/seed`
- CLI: `pnpm seed:questions`

## Verify

1. `pnpm seed:questions` or click **Seed 10** on the Questions page.
2. Confirm ten rows in `questions` and on `/questions`.
3. Repeat the seed; count stays the same.
