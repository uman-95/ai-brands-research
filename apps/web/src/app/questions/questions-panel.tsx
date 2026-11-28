'use client';

import { useState } from 'react';
import type { Question } from '@ai-brands/shared';
import { api } from '@/lib/api';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { DataTable, tableCellClass, tableRowClass } from '@/components/data-table';
import { TextField } from '@/components/field';
import { EmptyState, ErrorState } from '@/components/states';
import { formatListingDate } from '@/lib/format-date';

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
    <div className="space-y-[30px]">
      <Card className="p-[20px]">
        <div className="flex flex-col gap-[15px] sm:flex-row">
          <TextField
            className="min-w-0 flex-1 sm:w-auto"
            placeholder="Buyer question"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <div className="flex gap-[15px]">
            <Button
              className="flex-1 sm:flex-none"
              disabled={busy || text.trim().length < 8}
              onClick={() => void onCreate()}
            >
              {editing ? 'Save' : 'Add'}
            </Button>
            <Button
              className="flex-1 sm:flex-none"
              variant="ghost"
              disabled={busy}
              onClick={() => void onSeed()}
            >
              Seed 10
            </Button>
          </div>
        </div>
      </Card>
      {error ? <ErrorState message={error} /> : null}
      {items.length === 0 ? (
        <EmptyState message="No questions yet. Seed 10 buyer questions to start." />
      ) : (
        <DataTable headers={['ID', 'Question', 'Updated', '']} stickyLast>
          {items.map((item) => (
            <tr key={item.id} className={tableRowClass}>
              <td className={tableCellClass}>{item.id}</td>
              <td className={tableCellClass}>{item.text}</td>
              <td className={tableCellClass}>{formatListingDate(item.updatedAt)}</td>
              <td className={`${tableCellClass} sticky right-0 bg-white text-right`}>
                <button
                  className="mr-4 cursor-pointer text-[14.22px] text-[#6e39cb]"
                  onClick={() => {
                    setEditing(item);
                    setText(item.text);
                  }}
                >
                  Edit
                </button>
                <button
                  className="cursor-pointer text-[14.22px] text-[#f93131]"
                  onClick={() => void onDelete(item.id)}
                >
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
