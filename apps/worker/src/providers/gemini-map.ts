import { z } from 'zod';
import {
  PermanentError,
  toJson,
  type ProviderCitation,
  type ProviderSuccess,
} from '@ai-brands/shared';

const webChunkSchema = z.object({
  web: z
    .object({
      uri: z.string().optional(),
      title: z.string().optional(),
    })
    .optional(),
});

const geminiResponseSchema = z.object({
  text: z.string().optional(),
  candidates: z
    .array(
      z.object({
        content: z
          .object({
            parts: z.array(z.object({ text: z.string().optional() })).optional(),
          })
          .optional(),
        groundingMetadata: z
          .object({
            groundingChunks: z.array(webChunkSchema).optional(),
          })
          .optional(),
      }),
    )
    .optional(),
  usageMetadata: z
    .object({
      promptTokenCount: z.number().optional(),
      candidatesTokenCount: z.number().optional(),
      totalTokenCount: z.number().optional(),
    })
    .optional(),
});

const INPUT_USD_PER_MILLION = 0.1;
const OUTPUT_USD_PER_MILLION = 0.4;
const SEARCH_USD = 0.014;

export function estimateGeminiCost(inputTokens: number, outputTokens: number, searchCalls: number): number {
  return (inputTokens * INPUT_USD_PER_MILLION + outputTokens * OUTPUT_USD_PER_MILLION) / 1_000_000 + searchCalls * SEARCH_USD;
}

export function mapGeminiResponse(raw: unknown, fallbackModel: string): ProviderSuccess {
  const parsed = geminiResponseSchema.safeParse(raw);
  if (!parsed.success) {
    throw new PermanentError('Unexpected Gemini response shape');
  }
  const data = parsed.data;
  const candidate = data.candidates?.[0];
  const partText = candidate?.content?.parts?.map((part) => part.text ?? '').join('') ?? '';
  const answerText = (data.text ?? partText).trim();
  if (!answerText) {
    throw new PermanentError('Gemini returned an empty answer');
  }

  const citations: ProviderCitation[] = [];
  for (const chunk of candidate?.groundingMetadata?.groundingChunks ?? []) {
    if (chunk.web?.uri) {
      citations.push({
        url: chunk.web.uri,
        title: chunk.web.title ?? '',
        startIndex: null,
        endIndex: null,
      });
    }
  }

  const inputTokens = data.usageMetadata?.promptTokenCount ?? 0;
  const outputTokens = data.usageMetadata?.candidatesTokenCount ?? 0;
  const tokens = data.usageMetadata?.totalTokenCount ?? inputTokens + outputTokens;
  const searchCalls = citations.length > 0 ? 1 : 0;

  return {
    answerText,
    citations,
    usage: {
      tokens,
      searchCalls,
      costUsd: estimateGeminiCost(inputTokens, outputTokens, searchCalls),
    },
    modelVersion: fallbackModel,
    rawResponse: toJson(raw),
  };
}
