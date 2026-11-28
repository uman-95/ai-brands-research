import OpenAI from 'openai';
import { BUYER_SYSTEM_PROMPT, type AIProvider } from '@ai-brands/shared';
import { classifyProviderError } from './classify-error.js';
import { mapOpenAiResponse } from './openai-map.js';

export function createOpenAiAdapter(client: OpenAI, model: string): AIProvider {
  return {
    slug: 'openai',
    async ask(question: string) {
      try {
        const response = await client.responses.create({
          model,
          tools: [{ type: 'web_search_preview' }],
          input: [
            { role: 'system', content: BUYER_SYSTEM_PROMPT },
            { role: 'user', content: question },
          ],
        });
        return mapOpenAiResponse(response, model);
      } catch (error) {
        classifyProviderError(error);
      }
    },
  };
}
