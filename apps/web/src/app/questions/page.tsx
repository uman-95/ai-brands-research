import { Shell } from '@/components/shell';
import { ErrorState } from '@/components/states';
import { api } from '@/lib/api';
import { QuestionsPanel } from './questions-panel';

export default async function QuestionsPage() {
  try {
    const data = await api.questions.list();
    return (
      <Shell title="Questions">
        <QuestionsPanel initial={data.items} />
      </Shell>
    );
  } catch (error) {
    return (
      <Shell title="Questions">
        <ErrorState message={error instanceof Error ? error.message : 'Failed to load questions'} />
      </Shell>
    );
  }
}
