'use client';

import { useMemo, useState } from 'react';
import { providerSlugs, type AnalyticsRow } from '@ai-brands/shared';
import { api } from '@/lib/api';
import { DataTable } from '@/components/data-table';
import { EmptyState, ErrorState } from '@/components/states';

export function AnalyticsPanel(props: { initial: AnalyticsRow[] }) {
  const [items, setItems] = useState(props.initial);
  const [provider, setProvider] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [error, setError] = useState<string | null>(null);

  const query = useMemo(
    () => ({
      provider: provider || undefined,
      from: from ? new Date(from).toISOString() : undefined,
      to: to ? new Date(to).toISOString() : undefined,
    }),
    [provider, from, to],
  );

  async function applyFilters() {
    setError(null);
    try {
      const result = await api.analytics.list(query);
      setItems(result.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load analytics');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3 rounded-2xl bg-white p-5 shadow-sm">
        <select
          className="rounded-xl border border-slate-200 px-3 py-2"
          value={provider}
          onChange={(event) => setProvider(event.target.value)}
        >
          <option value="">All providers</option>
          {providerSlugs.map((slug) => (
            <option key={slug} value={slug}>
              {slug}
            </option>
          ))}
        </select>
        <input
          type="date"
          className="rounded-xl border border-slate-200 px-3 py-2"
          value={from}
          onChange={(event) => setFrom(event.target.value)}
        />
        <input
          type="date"
          className="rounded-xl border border-slate-200 px-3 py-2"
          value={to}
          onChange={(event) => setTo(event.target.value)}
        />
        <button className="rounded-xl bg-[#5b5ce6] px-4 py-2 text-white" onClick={() => void applyFilters()}>
          Filter
        </button>
      </div>
      {error ? <ErrorState message={error} /> : null}
      {items.length === 0 ? (
        <EmptyState message="No brand mentions yet. Start a run after seeding questions." />
      ) : (
        <DataTable headers={['Run', 'Question', 'Provider', 'Brand', 'Rank', 'Date', 'Citation']}>
          {items.map((row, index) => (
            <tr key={`${row.runId}-${row.questionId}-${row.provider}-${row.brandName}-${index}`} className="border-b border-slate-50">
              <td className="px-5 py-4">{row.runId}</td>
              <td className="px-5 py-4">{row.questionText}</td>
              <td className="px-5 py-4">{row.provider}</td>
              <td className="px-5 py-4">{row.brandName}</td>
              <td className="px-5 py-4">{row.rank}</td>
              <td className="px-5 py-4 text-slate-500">{new Date(row.date).toLocaleString()}</td>
              <td className="px-5 py-4">
                {row.citations[0] ? (
                  <a className="text-[#5b5ce6] underline" href={row.citations[0].url} target="_blank" rel="noreferrer">
                    {row.citations[0].title || row.citations[0].url}
                  </a>
                ) : (
                  '—'
                )}
              </td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}
