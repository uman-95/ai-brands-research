import moment from 'moment';
import type { AnalyticsRow, Run } from '@ai-brands/shared';

export function uniqueBrandCount(items: AnalyticsRow[]): number {
  return new Set(items.map((row) => row.brandName)).size;
}

export function summarizeBatchKpis(runs: Run[], now: Date | string = new Date()) {
  const startOfToday = moment(now).startOf('day');
  const todayRuns = runs.filter((run) => moment(run.startedAt ?? run.createdAt).isSameOrAfter(startOfToday));
  return {
    batchesToday: todayRuns.length,
    batchesTotal: runs.length,
    spendTodayUsd: todayRuns.reduce((sum, run) => sum + run.spentUsd, 0),
    spendTotalUsd: runs.reduce((sum, run) => sum + run.spentUsd, 0),
  };
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(amount);
}
