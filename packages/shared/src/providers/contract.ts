import type { Json } from '../json.js';
import type { ProviderSlug } from './types.js';

export type ProviderCitation = {
  url: string;
  title: string;
  startIndex: number | null;
  endIndex: number | null;
};

export type ProviderUsage = {
  tokens: number;
  searchCalls: number;
  costUsd: number;
};

export type ProviderSuccess = {
  answerText: string;
  citations: ProviderCitation[];
  usage: ProviderUsage;
  modelVersion: string;
  rawResponse: Json;
};

export type AIProvider = {
  readonly slug: ProviderSlug;
  ask(question: string): Promise<ProviderSuccess>;
};

export const BUYER_SYSTEM_PROMPT =
  'You are helping a buyer research options. Answer the question in natural language. When you recommend products or services, name specific brands and rank them. Do not output JSON.';
