import OpenAI from 'openai';
import { z } from 'zod';
import { QUESTION_SEED_PROMPT } from '@ai-brands/shared';

const seedSchema = z.object({
  questions: z.array(z.string().min(8)).length(10),
});

export async function generateQuestionTexts(client: OpenAI, model: string): Promise<string[]> {
  const response = await client.responses.create({
    model,
    input: QUESTION_SEED_PROMPT,
    text: {
      format: {
        type: 'json_schema',
        name: 'questions',
        strict: true,
        schema: {
          type: 'object',
          additionalProperties: false,
          required: ['questions'],
          properties: {
            questions: {
              type: 'array',
              minItems: 10,
              maxItems: 10,
              items: { type: 'string' },
            },
          },
        },
      },
    },
  });
  return seedSchema.parse(JSON.parse(response.output_text) as unknown).questions;
}
