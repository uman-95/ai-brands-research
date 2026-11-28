import { describe, expect, it } from 'vitest';
import { providerDisplayName, providerSlugs } from './types';

describe('providerDisplayName', () => {
  it('uses brand capitalization for every slug', () => {
    expect(providerSlugs.map(providerDisplayName)).toEqual(['OpenAI', 'Gemini', 'Claude', 'Perplexity']);
  });
});
