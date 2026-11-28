'use client';

import { useEffect, useState } from 'react';
import type { Run } from '@ai-brands/shared';
import { api } from '@/lib/api';
import { DataTable } from '@/components/data-table';
import { EmptyState, ErrorState } from '@/components/states';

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
      void api.runs.list().then((result) => {
        setItems(result.items);
        for (const run of result.items) {
          if (run.status === 'completed' && !seenCompleted.has(run.id)) {
            setToast(`Run ${run.id} finished`);
            setSeenCompleted((current) => new Set(current).add(run.id));
          }
        }
      }).catch((err: unknown) => {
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
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          className="rounded-xl bg-[#5b5ce6] px-4 py-3 text-white disabled:opacity-50"
          disabled={busy}
          onClick={() => void startRun()}
        >
          Start run
        </button>
      </div>
      {toast ? (
        <div className="rounded-2xl bg-emerald-50 px-5 py-4 text-emerald-800">{toast}</div>
      ) : null}
      {error ? <ErrorState message={error} /> : null}
      {items.length === 0 ? (
        <EmptyState message="No runs yet. Seed questions, then start a run." />
      ) : (
        <DataTable headers={['Run', 'Status', 'Progress', 'Spend', 'Started']}>
          {items.map((run) => (
            <tr key={run.id} className="border-b border-slate-50">
              <td className="px-5 py-4">{run.id}</td>
              <td className="px-5 py-4">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs uppercase">{run.status}</span>
              </td>
              <td className="px-5 py-4">
                {run.jobCounts.completed}/{run.jobCounts.total} done · {run.jobCounts.failed} failed
              </td>
              <td className="px-5 py-4">${run.spentUsd.toFixed(4)} / ${run.budgetUsd.toFixed(2)}</td>
              <td className="px-5 py-4 text-slate-500">
                {run.startedAt ? new Date(run.startedAt).toLocaleString() : '—'}
              </td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}
