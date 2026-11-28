import OpenAI from 'openai';
import { PermanentError, type AIProvider, type ProviderSlug } from '@ai-brands/shared';
import { createGeminiAdapter } from './gemini-adapter.js';
import { createOpenAiAdapter } from './openai-adapter.js';
import { createStubAdapter } from './stub-adapter.js';

export function createProviderRegistry(config: {
  openaiApiKey: string;
  openaiModel: string;
  geminiApiKey: string;
  geminiModel: string;
}): Map<ProviderSlug, AIProvider> {
  const openai = new OpenAI({ apiKey: config.openaiApiKey });
  return new Map<ProviderSlug, AIProvider>([
    ['openai', createOpenAiAdapter(openai, config.openaiModel)],
    ['gemini', createGeminiAdapter(config.geminiApiKey, config.geminiModel)],
    ['claude', createStubAdapter('claude')],
    ['perplexity', createStubAdapter('perplexity')],
  ]);
}

export function getProvider(registry: Map<ProviderSlug, AIProvider>, slug: ProviderSlug): AIProvider {
  const adapter = registry.get(slug);
  if (!adapter) {
    throw new PermanentError(`Unknown provider ${slug}`);
  }
  return adapter;
}
