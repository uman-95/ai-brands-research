import { z } from 'zod';
import {
  PermanentError,
  toJson,
  type ProviderCitation,
  type ProviderSuccess,
} from '@ai-brands/shared';

const annotationSchema = z.object({
  type: z.string(),
  url: z.string().optional(),
  title: z.string().optional(),
  start_index: z.number().optional(),
  end_index: z.number().optional(),
});

const contentSchema = z.object({
  type: z.string().optional(),
  text: z.string().optional(),
  annotations: z.array(annotationSchema).optional(),
});

const outputItemSchema = z.object({
  type: z.string(),
  content: z.array(contentSchema).optional(),
});

const openaiResponseSchema = z.object({
  model: z.string().optional(),
  output: z.array(outputItemSchema).optional(),
  usage: z
    .object({
      input_tokens: z.number().optional(),
      output_tokens: z.number().optional(),
      total_tokens: z.number().optional(),
    })
    .optional(),
});

const INPUT_USD_PER_MILLION = 0.15;
const OUTPUT_USD_PER_MILLION = 0.6;
const SEARCH_USD = 0.025;

export function estimateOpenAiCost(inputTokens: number, outputTokens: number, searchCalls: number): number {
  return (inputTokens * INPUT_USD_PER_MILLION + outputTokens * OUTPUT_USD_PER_MILLION) / 1_000_000 + searchCalls * SEARCH_USD;
}

export function mapOpenAiResponse(raw: unknown, fallbackModel: string): ProviderSuccess {
  const parsed = openaiResponseSchema.safeParse(raw);
  if (!parsed.success) {
    throw new PermanentError('Unexpected OpenAI response shape');
  }
  const data = parsed.data;
  const output = data.output ?? [];
  let answerText = '';
  const citations: ProviderCitation[] = [];
  let searchCalls = 0;

  for (const item of output) {
    if (item.type === 'web_search_call') {
      searchCalls += 1;
    }
    for (const part of item.content ?? []) {
      if (part.text) {
        answerText += part.text;
      }
      for (const annotation of part.annotations ?? []) {
        if (annotation.type === 'url_citation' && annotation.url) {
          citations.push({
            url: annotation.url,
            title: annotation.title ?? '',
            startIndex: annotation.start_index ?? null,
            endIndex: annotation.end_index ?? null,
          });
        }
      }
    }
  }

  if (!answerText.trim()) {
    throw new PermanentError('OpenAI returned an empty answer');
  }

  const inputTokens = data.usage?.input_tokens ?? 0;
  const outputTokens = data.usage?.output_tokens ?? 0;
  const tokens = data.usage?.total_tokens ?? inputTokens + outputTokens;

  return {
    answerText,
    citations,
    usage: {
      tokens,
      searchCalls,
      costUsd: estimateOpenAiCost(inputTokens, outputTokens, searchCalls),
    },
    modelVersion: data.model ?? fallbackModel,
    rawResponse: toJson(raw),
  };
}
