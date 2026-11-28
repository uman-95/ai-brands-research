'use client';

import { useEffect, useState } from 'react';
import type { Run } from '@ai-brands/shared';
import { api } from '@/lib/api';
import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { DataTable, tableCellClass, tableRowClass } from '@/components/data-table';
import { EmptyState, ErrorState } from '@/components/states';
import { formatListingDate } from '@/lib/format-date';

export function JobsPanel(props: { initial: Run[] }) {
  const [items, setItems] = useState(props.initial);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [seenCompleted, setSeenCompleted] = useState<Set<number>>(
    () => new Set(props.initial.filter((run) => run.status === 'completed').map((run) => run.id)),
  );

  useEffect(() => {
    const timer = setInterval(() => {
      void api.runs
        .list()
        .then((result) => {
          setItems(result.items);
          for (const run of result.items) {
            if (run.status === 'completed' && !seenCompleted.has(run.id)) {
              setToast(`Run ${run.id} finished`);
              setSeenCompleted((current) => new Set(current).add(run.id));
            }
          }
        })
        .catch((err: unknown) => {
          setError(err instanceof Error ? err.message : 'Failed to refresh runs');
        });
    }, 2000);
    return () => clearInterval(timer);
  }, [seenCompleted]);

  async function startRun() {
    setBusy(true);
    setError(null);
    try {
      const run = await api.runs.start();
      setItems((current) => [run, ...current]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start run');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-[30px]">
      <div className="flex justify-end">
        <Button disabled={busy} onClick={() => void startRun()}>
          Start run
        </Button>
      </div>
      {toast ? (
        <Card className="bg-[#d7ffc3] px-[20px] py-[16px] text-[14.22px] text-[#3a3541]">
          {toast}
        </Card>
      ) : null}
      {error ? <ErrorState message={error} /> : null}
      {items.length === 0 ? (
        <EmptyState message="No runs yet. Seed questions, then start a run." />
      ) : (
        <DataTable headers={['Run', 'Status', 'Progress', 'Spend', 'Started']}>
          {items.map((run) => (
            <tr key={run.id} className={tableRowClass}>
              <td className={tableCellClass}>{run.id}</td>
              <td className={tableCellClass}>
                <Badge label={run.status} />
              </td>
              <td className={tableCellClass}>
                {run.jobCounts.completed}/{run.jobCounts.total} done · {run.jobCounts.failed} failed
              </td>
              <td className={tableCellClass}>
                ${run.spentUsd.toFixed(4)} / ${run.budgetUsd.toFixed(2)}
              </td>
              <td className={tableCellClass}>
                {run.startedAt ? formatListingDate(run.startedAt) : '—'}
              </td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}
