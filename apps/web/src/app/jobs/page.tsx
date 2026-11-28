import { Shell } from '@/components/shell';
import { ErrorState } from '@/components/states';
import { api } from '@/lib/api';
import { JobsPanel } from './jobs-panel';

export default async function JobsPage() {
  try {
    const data = await api.runs.list();
    return (
      <Shell title="Jobs">
        <JobsPanel initial={data.items} />
      </Shell>
    );
  } catch (error) {
    return (
      <Shell title="Jobs">
        <ErrorState message={error instanceof Error ? error.message : 'Failed to load runs'} />
      </Shell>
    );
  }
}
