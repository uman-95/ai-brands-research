import { Shell } from '@/components/shell';
import { ErrorState } from '@/components/states';
import { api } from '@/lib/api';
import { ProvidersPanel } from './providers-panel';

export default async function ProvidersPage() {
  try {
    const [providers, usage] = await Promise.all([api.providers.list(), api.providers.usage()]);
    return (
      <Shell title="AI Providers">
        <ProvidersPanel providers={providers.items} usage={usage.items} />
      </Shell>
    );
  } catch (error) {
    return (
      <Shell title="AI Providers">
        <ErrorState message={error instanceof Error ? error.message : 'Failed to load providers'} />
      </Shell>
    );
  }
}
