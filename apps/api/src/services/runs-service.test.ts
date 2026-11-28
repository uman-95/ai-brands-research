import { describe, expect, it, vi } from 'vitest';
import { createRunsService } from './runs-service.js';

describe('createRunsService.start', () => {
  it('enqueues one job per question and enabled provider with a stable job id', async () => {
    const add = vi.fn();
    const openaiQueue = { add };
    const service = createRunsService({
      runs: {
        create: vi.fn().mockResolvedValue({
          id: 7,
          status: 'running',
          budgetUsd: '10',
          spentUsd: '0',
          pauseReason: null,
          startedAt: new Date(),
          finishedAt: null,
          createdAt: new Date(),
        }),
        jobCounts: vi.fn().mockResolvedValue({ total: 2, completed: 0, failed: 0, pending: 2 }),
        list: vi.fn(),
        getById: vi.fn(),
        setStatus: vi.fn(),
        addSpend: vi.fn(),
      } as never,
      questions: {
        list: vi.fn().mockResolvedValue([
          { id: 1, text: 'Best CRM for 10 person startup' },
          { id: 2, text: 'Top brands for football boots' },
        ]),
      } as never,
      providers: {
        listEnabledSlugs: vi.fn().mockResolvedValue(['openai']),
      } as never,
      usage: {
        failureTotals: vi.fn().mockResolvedValue([]),
      } as never,
      queues: new Map([['openai', openaiQueue]]) as never,
      budgetUsd: 10,
    });

    const run = await service.start();
    expect(run.id).toBe(7);
    expect(add).toHaveBeenCalledTimes(2);
    expect(add).toHaveBeenCalledWith(
      'ask',
      { runId: 7, questionId: 1, provider: 'openai' },
      { jobId: '7-1-openai' },
    );
  });
});
