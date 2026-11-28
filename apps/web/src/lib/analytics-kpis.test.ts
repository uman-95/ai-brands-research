import { describe, expect, it } from 'vitest';
import type { Run } from '@ai-brands/shared';
import { formatUsd, summarizeBatchKpis, uniqueBrandCount } from './analytics-kpis';

function run(partial: Pick<Run, 'id' | 'spentUsd' | 'startedAt' | 'createdAt'>): Run {
  return {
    status: 'completed',
    budgetUsd: 10,
    pauseReason: null,
    finishedAt: null,
    jobCounts: { total: 1, completed: 1, failed: 0, pending: 0 },
    ...partial,
  };
}

describe('summarizeBatchKpis', () => {
  const now = '2026-11-28T16:00:00';

  it('splits batches and spend into today vs all-time', () => {
    const kpis = summarizeBatchKpis(
      [
        run({ id: 1, spentUsd: 1.5, startedAt: '2026-11-28T09:00:00', createdAt: '2026-11-28T09:00:00' }),
        run({ id: 2, spentUsd: 2, startedAt: '2026-11-27T09:00:00', createdAt: '2026-11-27T09:00:00' }),
      ],
      now,
    );
    expect(kpis).toEqual({
      batchesToday: 1,
      batchesTotal: 2,
      spendTodayUsd: 1.5,
      spendTotalUsd: 3.5,
    });
  });
});

describe('uniqueBrandCount', () => {
  it('counts distinct brand names', () => {
    expect(
      uniqueBrandCount([
        { runId: 1, questionId: 1, questionText: 'q', provider: 'openai', brandName: 'SEY Coffee', rank: 1, date: nowIso(), citations: [] },
        { runId: 1, questionId: 1, questionText: 'q', provider: 'openai', brandName: 'SEY Coffee', rank: 1, date: nowIso(), citations: [] },
        { runId: 1, questionId: 1, questionText: 'q', provider: 'openai', brandName: 'La Cabra', rank: 2, date: nowIso(), citations: [] },
      ]),
    ).toBe(2);
  });
});

describe('formatUsd', () => {
  it('formats USD for KPI display', () => {
    expect(formatUsd(1.5)).toBe('$1.50');
  });
});

function nowIso(): string {
  return '2026-11-28T09:00:00.000Z';
}
