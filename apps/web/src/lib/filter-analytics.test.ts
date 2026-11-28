import { describe, expect, it } from 'vitest';
import { filterAnalyticsGroups } from './filter-analytics';
import type { AnalyticsGroup } from './group-analytics';

const coffee: AnalyticsGroup = {
  runId: 1,
  questionId: 2,
  questionText: 'Top-rated coffee shops in Brooklyn',
  provider: 'openai',
  date: '2026-09-01T21:00:00.000Z',
  brands: [{ name: 'SEY Coffee', rank: 1 }, { name: 'La Cabra', rank: 2 }],
  citations: [],
};

const yoga: AnalyticsGroup = {
  runId: 1,
  questionId: 6,
  questionText: 'Best yoga studios in Los Angeles',
  provider: 'openai',
  date: '2026-09-01T21:00:00.000Z',
  brands: [{ name: 'Hot 8 Yoga', rank: 1 }],
  citations: [],
};

describe('filterAnalyticsGroups', () => {
  it('returns all groups when the query is shorter than 2 characters', () => {
    expect(filterAnalyticsGroups([coffee, yoga], 'c')).toEqual([coffee, yoga]);
  });

  it('matches question text and brand names', () => {
    expect(filterAnalyticsGroups([coffee, yoga], 'coffee').map((group) => group.questionId)).toEqual([2]);
    expect(filterAnalyticsGroups([coffee, yoga], 'la cab').map((group) => group.questionId)).toEqual([2]);
    expect(filterAnalyticsGroups([coffee, yoga], 'yoga').map((group) => group.questionId)).toEqual([6]);
  });
});
