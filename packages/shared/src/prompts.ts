export const QUESTION_SEED_PROMPT = `Generate exactly 10 buyer-research questions that a person would type into ChatGPT, Gemini, Perplexity, or Claude.

Style examples:
- "Best CRM for 10 person startup"
- "Top 5 pizza restaurants in downtown vancouver"
- "Top brands for football boots"

Rules:
- Mix product categories, local services, and consumer brands.
- Each question should elicit ranked brand or business names in an answer.
- Return JSON only: { "questions": string[10] }
- No numbering, no commentary.`;
