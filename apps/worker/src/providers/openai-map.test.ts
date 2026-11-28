import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { mapOpenAiResponse } from './openai-map.js';

const fixture = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'fixtures/openai-web-search.json'), 'utf8'),
) as unknown;

describe('mapOpenAiResponse', () => {
  it('maps answer text and url_citation annotations from the API payload', () => {
    const mapped = mapOpenAiResponse(fixture, 'gpt-4o-mini');
    expect(mapped.answerText).toContain('HubSpot');
    expect(mapped.citations).toEqual([
      {
        url: 'https://www.hubspot.com',
        title: 'HubSpot CRM',
        startIndex: 0,
        endIndex: 7,
      },
    ]);
    expect(mapped.usage.searchCalls).toBe(1);
    expect(mapped.usage.tokens).toBe(120);
    expect(mapped.modelVersion).toBe('gpt-4o-mini');
  });
});
