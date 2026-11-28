'use client';

import { useMemo, useState } from 'react';
import type { AiProvider, ProviderRunUsage } from '@ai-brands/shared';
import { api } from '@/lib/api';
import { DataTable } from '@/components/data-table';
import { EmptyState, ErrorState } from '@/components/states';

export function ProvidersPanel(props: { providers: AiProvider[]; usage: ProviderRunUsage[] }) {
  const [providers, setProviders] = useState(props.providers);
  const [usage, setUsage] = useState(props.usage);
  const [error, setError] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const map = new Map<string, ProviderRunUsage[]>();
    for (const row of usage) {
      const current = map.get(row.provider) ?? [];
      current.push(row);
      map.set(row.provider, current);
    }
    return map;
  }, [usage]);

  async function toggle(slug: AiProvider['slug'], enabled: boolean) {
    setError(null);
    try {
      await api.providers.setEnabled(slug, enabled);
      const [nextProviders, nextUsage] = await Promise.all([api.providers.list(), api.providers.usage()]);
      setProviders(nextProviders.items);
      setUsage(nextUsage.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update provider');
    }
  }

  return (
    <div className="space-y-8">
      {error ? <ErrorState message={error} /> : null}
      <div className="grid gap-4 md:grid-cols-2">
        {providers.map((provider) => (
          <article key={provider.slug} className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">{provider.displayName}</h2>
                <p className="text-sm text-slate-500">{provider.slug}</p>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={provider.enabled}
                  onChange={(event) => void toggle(provider.slug, event.target.checked)}
                />
                {provider.enabled ? 'Enabled' : 'Disabled'}
              </label>
            </div>
          </article>
        ))}
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Token usage per run</h2>
        {providers.map((provider) => {
          const rows = grouped.get(provider.slug) ?? [];
          return (
            <div key={provider.slug} className="space-y-3">
              <h3 className="text-sm font-medium uppercase tracking-wide text-slate-500">
                {provider.displayName}
              </h3>
              {rows.length === 0 ? (
                <EmptyState message={`No usage recorded for ${provider.displayName} yet.`} />
              ) : (
                <DataTable headers={['Run', 'Status', 'Tokens', 'Search calls', 'Cost USD', 'Answers', 'Failures']}>
                  {rows.map((row) => (
                    <tr key={`${row.provider}-${row.runId}`} className="border-b border-slate-50">
                      <td className="px-5 py-4">{row.runId}</td>
                      <td className="px-5 py-4">{row.runStatus}</td>
                      <td className="px-5 py-4">{row.tokens.toLocaleString()}</td>
                      <td className="px-5 py-4">{row.searchCalls}</td>
                      <td className="px-5 py-4">${row.costUsd.toFixed(4)}</td>
                      <td className="px-5 py-4">{row.answerCount}</td>
                      <td className="px-5 py-4">{row.failureCount}</td>
                    </tr>
                  ))}
                </DataTable>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
