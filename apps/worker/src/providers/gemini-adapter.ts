import { GoogleGenAI } from '@google/genai';
import { BUYER_SYSTEM_PROMPT, type AIProvider } from '@ai-brands/shared';
import { classifyProviderError } from './classify-error.js';
import { mapGeminiResponse } from './gemini-map.js';

export function createGeminiAdapter(apiKey: string, model: string): AIProvider {
  const client = new GoogleGenAI({ apiKey });
  return {
    slug: 'gemini',
    async ask(question: string) {
      try {
        const response = await client.models.generateContent({
          model,
          contents: question,
          config: {
            systemInstruction: BUYER_SYSTEM_PROMPT,
            tools: [{ googleSearch: {} }],
          },
        });
        return mapGeminiResponse(response, model);
      } catch (error) {
        classifyProviderError(error);
      }
    },
  };
}
