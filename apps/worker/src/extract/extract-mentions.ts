import OpenAI from 'openai';
import { TransientError } from '@ai-brands/shared';
import { parseMentionsPayload, type ParsedMention } from './parse-mentions.js';

const schema = {
  type: 'object',
  additionalProperties: false,
  required: ['brands'],
  properties: {
    brands: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'rank', 'startIndex', 'endIndex'],
        properties: {
          name: { type: 'string' },
          rank: { type: 'integer' },
          startIndex: { type: ['integer', 'null'] },
          endIndex: { type: ['integer', 'null'] },
        },
      },
    },
  },
} as const;

export async function extractMentions(
  client: OpenAI,
  model: string,
  answerText: string,
): Promise<ParsedMention[]> {
  const response = await client.responses.create({
    model,
    input: [
      {
        role: 'system',
        content:
          'Extract ranked brand or business names from the answer. Use appearance order as rank. Character offsets refer to the given answer text. Do not invent URLs.',
      },
      { role: 'user', content: answerText },
    ],
    text: {
      format: {
        type: 'json_schema',
        name: 'brand_mentions',
        strict: true,
        schema,
      },
    },
  });
  const text = response.output_text;
  if (!text) {
    throw new TransientError('mention extraction returned empty output');
  }
  try {
    return parseMentionsPayload(JSON.parse(text) as unknown);
  } catch {
    throw new TransientError('mention extraction payload was invalid');
  }
}
