import type { RunsRepo, UsageRepo } from '@ai-brands/db';

export async function maybeCompleteRun(
  runId: number,
  expectedTotal: number,
  deps: { runs: RunsRepo; usage: UsageRepo },
): Promise<void> {
  const failures = await deps.usage.failureTotals(runId);
  const failed = failures.reduce((sum, row) => sum + row.failureCount, 0);
  const counts = await deps.runs.jobCounts(runId, expectedTotal, failed);
  if (counts.completed + counts.failed < expectedTotal) {
    return;
  }
  const status = counts.completed === 0 ? 'failed' : 'completed';
  await deps.runs.setStatus(runId, status, { finishedAt: new Date() });
}
