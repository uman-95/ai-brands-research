'use client';

import { useState } from 'react';
import type { Question } from '@ai-brands/shared';
import { api } from '@/lib/api';
import { DataTable } from '@/components/data-table';
import { EmptyState, ErrorState } from '@/components/states';

export function QuestionsPanel(props: { initial: Question[] }) {
  const [items, setItems] = useState(props.initial);
  const [text, setText] = useState('');
  const [editing, setEditing] = useState<Question | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const result = await api.questions.list();
    setItems(result.items);
  }

  async function onCreate() {
    setBusy(true);
    setError(null);
    try {
      if (editing) {
        await api.questions.update(editing.id, text);
        setEditing(null);
      } else {
        await api.questions.create(text);
      }
      setText('');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setBusy(false);
    }
  }

  async function onSeed() {
    setBusy(true);
    setError(null);
    try {
      await api.questions.seed();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to seed');
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(id: number) {
    setBusy(true);
    setError(null);
    try {
      await api.questions.remove(id);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="flex gap-3">
          <input
            className="flex-1 rounded-xl border border-slate-200 px-4 py-3"
            placeholder="Buyer question"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <button
            className="rounded-xl bg-[#5b5ce6] px-4 py-3 text-white disabled:opacity-50"
            disabled={busy || text.trim().length < 8}
            onClick={() => void onCreate()}
          >
            {editing ? 'Save' : 'Add'}
          </button>
          <button
            className="rounded-xl border border-slate-200 px-4 py-3 disabled:opacity-50"
            disabled={busy}
            onClick={() => void onSeed()}
          >
            Seed 10
          </button>
        </div>
      </div>
      {error ? <ErrorState message={error} /> : null}
      {items.length === 0 ? (
        <EmptyState message="No questions yet. Seed 10 buyer questions to start." />
      ) : (
        <DataTable headers={['ID', 'Question', 'Updated', '']}>
          {items.map((item) => (
            <tr key={item.id} className="border-b border-slate-50">
              <td className="px-5 py-4">{item.id}</td>
              <td className="px-5 py-4">{item.text}</td>
              <td className="px-5 py-4 text-slate-500">{new Date(item.updatedAt).toLocaleString()}</td>
              <td className="px-5 py-4 text-right">
                <button
                  className="mr-3 text-[#5b5ce6]"
                  onClick={() => {
                    setEditing(item);
                    setText(item.text);
                  }}
                >
                  Edit
                </button>
                <button className="text-rose-600" onClick={() => void onDelete(item.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}
