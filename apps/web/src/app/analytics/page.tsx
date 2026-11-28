import { Shell } from '@/components/shell';
import { ErrorState } from '@/components/states';
import { api } from '@/lib/api';
import { AnalyticsPanel } from './analytics-panel';

export default async function AnalyticsPage() {
  try {
    const data = await api.analytics.list({});
    return (
      <Shell title="Analytics">
        <AnalyticsPanel initial={data.items} />
      </Shell>
    );
  } catch (error) {
    return (
      <Shell title="Analytics">
        <ErrorState message={error instanceof Error ? error.message : 'Failed to load analytics'} />
      </Shell>
    );
  }
}
