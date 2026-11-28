import { Shell } from '@/components/shell';
import { ErrorState } from '@/components/states';
import { api } from '@/lib/api';
import { AnalyticsPanel } from './analytics-panel';

export default async function AnalyticsPage() {
  try {
    const [data, questions, runs] = await Promise.all([
      api.analytics.list({}),
      api.questions.list(),
      api.runs.list(),
    ]);
    return (
      <Shell title="Analytics">
        <AnalyticsPanel
          initial={data.items}
          questionCount={questions.items.length}
          runs={runs.items}
        />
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
