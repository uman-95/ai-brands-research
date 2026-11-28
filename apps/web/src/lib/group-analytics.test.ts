import { describe, expect, it } from 'vitest';
import type { AnalyticsRow } from '@ai-brands/shared';
import { groupAnalyticsRows } from './group-analytics';

function row(partial: Partial<AnalyticsRow> & Pick<AnalyticsRow, 'brandName' | 'rank'>): AnalyticsRow {
  return {
    runId: 1,
    questionId: 10,
    questionText: 'Top-rated coffee shops in Brooklyn',
    provider: 'openai',
    date: '2026-01-02T00:00:00.000Z',
    citations: [],
    ...partial,
  };
}

describe('groupAnalyticsRows', () => {
  it('groups the same question and provider in a run and sorts brands by rank', () => {
    const groups = groupAnalyticsRows([
      row({ brandName: 'La Cabra', rank: 2, citations: [{ url: 'https://lacabra.example', title: 'La Cabra' }] }),
      row({ brandName: 'SEY Coffee', rank: 1, citations: [{ url: 'https://sey.example', title: 'SEY Coffee' }] }),
      row({ brandName: 'Partners Coffee', rank: 3 }),
    ]);

    expect(groups).toHaveLength(1);
    expect(groups[0]?.provider).toBe('openai');
    expect(groups[0]?.brands.map((brand) => brand.name)).toEqual([
      'SEY Coffee',
      'La Cabra',
      'Partners Coffee',
    ]);
    expect(groups[0]?.citations.map((citation) => citation.url)).toEqual([
      'https://lacabra.example',
      'https://sey.example',
    ]);
  });

  it('keeps different providers and runs as separate groups', () => {
    const groups = groupAnalyticsRows([
      row({ brandName: 'SEY Coffee', rank: 1 }),
      row({ brandName: 'SEY Coffee', rank: 1, provider: 'gemini' }),
      row({ brandName: 'SEY Coffee', rank: 1, runId: 2 }),
    ]);

    expect(groups.map((group) => `${group.runId}:${group.provider}`)).toEqual([
      '2:openai',
      '1:openai',
      '1:gemini',
    ]);
  });
});
