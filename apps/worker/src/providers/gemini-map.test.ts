import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { mapGeminiResponse } from './gemini-map.js';

const fixture = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'fixtures/gemini-grounding.json'), 'utf8'),
) as unknown;

describe('mapGeminiResponse', () => {
  it('maps answer text and groundingChunks from the API payload', () => {
    const mapped = mapGeminiResponse(fixture, 'gemini-3.5-flash-lite');
    expect(mapped.answerText).toContain('Nike');
    expect(mapped.citations).toEqual([
      {
        url: 'https://www.nike.com',
        title: 'Nike Football',
        startIndex: null,
        endIndex: null,
      },
    ]);
    expect(mapped.usage.tokens).toBe(35);
    expect(mapped.usage.searchCalls).toBe(1);
  });
});
