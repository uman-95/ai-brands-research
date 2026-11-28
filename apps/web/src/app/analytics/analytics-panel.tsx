'use client';

import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, CircleDollarSign, CircleQuestionMark, Layers, Tags, Wallet } from 'lucide-react';
import { providerDisplayName, type AnalyticsRow, type Run } from '@ai-brands/shared';
import { api } from '@/lib/api';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import {
  DataTable,
  tableCellClass,
  tableCellCompactClass,
  tableRowClass,
} from '@/components/data-table';
import { TextField } from '@/components/field';
import { KpiCard } from '@/components/kpi-card';
import { ListingSearch } from '@/components/listing-search';
import { PlatformFilter } from '@/components/platform-filter';
import { ProviderLogo } from '@/components/provider-logo';
import { EmptyState, ErrorState } from '@/components/states';
import { formatUsd, summarizeBatchKpis, uniqueBrandCount } from '@/lib/analytics-kpis';
import { brandTextColor } from '@/lib/brand-color';
import { filterAnalyticsGroups } from '@/lib/filter-analytics';
import { formatListingDate } from '@/lib/format-date';
import { groupAnalyticsRows } from '@/lib/group-analytics';

const searchDelayMs = 300;

export function AnalyticsPanel(props: {
  initial: AnalyticsRow[];
  questionCount: number;
  runs: Run[];
}) {
  const [items, setItems] = useState(props.initial);
  const [provider, setProvider] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [searchDraft, setSearchDraft] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  const query = useMemo(
    () => ({
      provider: provider || undefined,
      from: from ? new Date(from).toISOString() : undefined,
      to: to ? new Date(to).toISOString() : undefined,
    }),
    [provider, from, to],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchQuery(searchDraft);
    }, searchDelayMs);
    return () => window.clearTimeout(timer);
  }, [searchDraft]);

  const groups = useMemo(() => groupAnalyticsRows(items), [items]);
  const visibleGroups = useMemo(
    () => filterAnalyticsGroups(groups, searchQuery),
    [groups, searchQuery],
  );

  const kpis = useMemo(() => {
    const batches = summarizeBatchKpis(props.runs);
    return {
      questions: String(props.questionCount),
      brands: String(uniqueBrandCount(props.initial)),
      batchesToday: String(batches.batchesToday),
      batchesTotal: String(batches.batchesTotal),
      spendToday: formatUsd(batches.spendTodayUsd),
      spendTotal: formatUsd(batches.spendTotalUsd),
    };
  }, [props.initial, props.questionCount, props.runs]);

  async function applyFilters() {
    setError(null);
    try {
      const result = await api.analytics.list(query);
      setItems(result.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load analytics');
    }
  }

  function submitSearch() {
    setSearchQuery(searchDraft);
  }

  return (
    <div className="space-y-5 md:space-y-[30px]">
      <div className="grid grid-cols-1 gap-[15px] sm:grid-cols-2 xl:grid-cols-3">
        <KpiCard
          label="Questions"
          value={kpis.questions}
          icon={CircleQuestionMark}
          iconBg="#deccfe"
          bar="#6e39cb"
        />
        <KpiCard label="Brands" value={kpis.brands} icon={Tags} iconBg="#d7ffc3" bar="#533fe4" />
        <KpiCard
          label="Batches today"
          value={kpis.batchesToday}
          icon={CalendarDays}
          iconBg="#ffdfdf"
          bar="#f93131"
        />
        <KpiCard
          label="Total batches"
          value={kpis.batchesTotal}
          icon={Layers}
          iconBg="#e0f8ff"
          bar="#2dccff"
        />
        <KpiCard
          label="Spend today"
          value={kpis.spendToday}
          icon={CircleDollarSign}
          iconBg="#deccfe"
          bar="#6e39cb"
        />
        <KpiCard
          label="Total spend"
          value={kpis.spendTotal}
          icon={Wallet}
          iconBg="#d7ffc3"
          bar="#533fe4"
        />
      </div>

      <div className="space-y-3">
        <Card className="flex flex-col gap-3 p-3 sm:flex-row sm:flex-wrap sm:items-center md:px-4 md:py-3">
          <PlatformFilter value={provider} onChange={setProvider} />
          <TextField type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
          <TextField type="date" value={to} onChange={(event) => setTo(event.target.value)} />
          <Button variant="ghost" onClick={() => void applyFilters()}>
            Filter
          </Button>
          <ListingSearch
            value={searchDraft}
            onChange={setSearchDraft}
            onSubmit={submitSearch}
          />
        </Card>

        {error ? <ErrorState message={error} /> : null}
        {groups.length === 0 ? (
          <EmptyState message="No brand mentions yet. Start a run after seeding questions." />
        ) : visibleGroups.length === 0 ? (
          <EmptyState message="No questions or brands match that search." />
        ) : (
          <DataTable
            headers={[
              { key: 'que-id', label: 'Que ID', title: 'Question ID', className: 'w-px px-3 whitespace-nowrap' },
              { key: 'batch', label: 'Batch', className: 'w-px px-3 whitespace-nowrap' },
              { key: 'question', label: 'Question', className: 'min-w-[280px] w-[42%] px-4 md:px-6' },
              { key: 'platform', label: 'AI Platform', className: 'w-px px-3 whitespace-nowrap' },
              { key: 'brands', label: 'Brands', className: 'w-px px-3' },
              { key: 'date', label: 'Date', className: 'w-px px-3 whitespace-nowrap' },
              { key: 'citation', label: 'Citation', className: 'px-3' },
            ]}
          >
            {visibleGroups.map((group) => (
              <tr key={`${group.runId}-${group.questionId}-${group.provider}`} className={tableRowClass}>
                <td className={tableCellCompactClass}>{group.questionId}</td>
                <td className={tableCellCompactClass}>{group.runId}</td>
                <td className={`${tableCellClass} min-w-[280px]`}>{group.questionText}</td>
                <td className={tableCellCompactClass}>
                  <span className="inline-flex items-center gap-2 text-[#3a3541]">
                    <ProviderLogo slug={group.provider} size={18} />
                    {providerDisplayName(group.provider)}
                  </span>
                </td>
                <td className={`${tableCellCompactClass} whitespace-normal`}>
                  <div className="flex w-max max-w-[140px] flex-col items-start gap-2">
                    {group.brands.map((brand) => (
                      <span
                        key={`${brand.rank}-${brand.name}`}
                        className="inline-flex max-w-full rounded-[8px] border border-[#dbdcde] bg-white px-2 py-1 text-[12.64px] font-medium break-words whitespace-normal"
                        style={{ color: brandTextColor(brand.name) }}
                      >
                        {brand.name}
                      </span>
                    ))}
                  </div>
                </td>
                <td className={tableCellCompactClass}>{formatListingDate(group.date)}</td>
                <td className={`${tableCellClass} px-3 md:px-4`}>
                  {group.citations[0] ? (
                    <div className="flex flex-col gap-2">
                      {group.citations.map((citation) => (
                        <a
                          key={citation.url}
                          className="cursor-pointer text-[#6e39cb]"
                          href={citation.url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {citation.title || citation.url}
                        </a>
                      ))}
                    </div>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            ))}
          </DataTable>
        )}
      </div>
    </div>
  );
}
