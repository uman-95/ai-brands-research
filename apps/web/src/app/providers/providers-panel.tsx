'use client';

import { useMemo, useState } from 'react';
import type { AiProvider, ProviderRunUsage } from '@ai-brands/shared';
import { api } from '@/lib/api';
import { Badge } from '@/components/badge';
import { Card } from '@/components/card';
import { DataTable, tableCellClass, tableRowClass } from '@/components/data-table';
import { ProviderLogo } from '@/components/provider-logo';
import { Toggle } from '@/components/toggle';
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
    <div className="space-y-[30px]">
      {error ? <ErrorState message={error} /> : null}
      <div className="grid gap-[15px] md:grid-cols-2">
        {providers.map((provider) => (
          <Card key={provider.slug} className="flex flex-wrap items-center gap-[15px] p-4 md:p-[20px]">
            <div className="flex size-[49px] shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-[#f4f5f9]">
              <ProviderLogo slug={provider.slug} size={28} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[18px] text-[#3a3541]">{provider.displayName}</p>
            </div>
            <Toggle
              checked={provider.enabled}
              label={provider.enabled ? 'Enabled' : 'Disabled'}
              onChange={(next) => void toggle(provider.slug, next)}
            />
          </Card>
        ))}
      </div>

      <section className="space-y-[20px]">
        <h2 className="text-[20.25px] font-medium text-[#3a3541]">Token usage per run</h2>
        {providers.map((provider) => {
          const rows = grouped.get(provider.slug) ?? [];
          return (
            <div key={provider.slug} className="space-y-[12px]">
              <h3 className="text-[16px] text-[#89868d]">{provider.displayName}</h3>
              {rows.length === 0 ? (
                <EmptyState message={`No usage recorded for ${provider.displayName} yet.`} />
              ) : (
                <DataTable
                  headers={['Run', 'Status', 'Tokens', 'Search calls', 'Cost USD', 'Answers', 'Failures']}
                >
                  {rows.map((row) => (
                    <tr key={`${row.provider}-${row.runId}`} className={tableRowClass}>
                      <td className={tableCellClass}>{row.runId}</td>
                      <td className={tableCellClass}>
                        <Badge label={row.runStatus} />
                      </td>
                      <td className={tableCellClass}>{row.tokens.toLocaleString()}</td>
                      <td className={tableCellClass}>{row.searchCalls}</td>
                      <td className={tableCellClass}>${row.costUsd.toFixed(4)}</td>
                      <td className={tableCellClass}>{row.answerCount}</td>
                      <td className={tableCellClass}>{row.failureCount}</td>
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
