import { describe, expect, it, vi } from 'vitest';
import { PermanentError, type AIProvider, type ProviderSlug } from '@ai-brands/shared';
import { processProviderJob, type ProviderJobDeps } from './process-provider-job.js';

function mockDeps(overrides: Partial<ProviderJobDeps> = {}): ProviderJobDeps {
  const adapter: AIProvider = {
    slug: 'openai',
    ask: vi.fn().mockResolvedValue({
      answerText: 'HubSpot then Pipedrive',
      citations: [{ url: 'https://hubspot.com', title: 'HubSpot', startIndex: 0, endIndex: 7 }],
      usage: { tokens: 10, searchCalls: 1, costUsd: 0.01 },
      modelVersion: 'gpt-4o-mini',
      rawResponse: { ok: true },
    }),
  };
  const registry = new Map<ProviderSlug, AIProvider>([['openai', adapter]]);
  return {
    runs: {
      getById: vi.fn().mockResolvedValue({
        id: 1,
        status: 'running',
        budgetUsd: '10',
        spentUsd: '0',
      }),
      setStatus: vi.fn(),
      addSpend: vi.fn(),
    } as unknown as ProviderJobDeps['runs'],
    questions: {
      getById: vi.fn().mockResolvedValue({ id: 9, text: 'Best CRM for 10 person startup' }),
    } as unknown as ProviderJobDeps['questions'],
    answers: {
      find: vi.fn().mockResolvedValue(undefined),
      insertIdempotent: vi.fn().mockResolvedValue({ id: 42 }),
    } as unknown as ProviderJobDeps['answers'],
    citations: {
      insertMany: vi.fn(),
    } as unknown as ProviderJobDeps['citations'],
    usage: {
      addSuccess: vi.fn(),
      addFailure: vi.fn(),
      markAlertSent: vi.fn(),
    } as unknown as ProviderJobDeps['usage'],
    registry,
    extractionQueue: {
      add: vi.fn(),
    } as unknown as ProviderJobDeps['extractionQueue'],
    budgetUsd: 10,
    failureRateThreshold: 0.2,
    failureRateMinAttempts: 5,
    ...overrides,
  };
}

describe('processProviderJob', () => {
  it('does not double-write when the answer already exists', async () => {
    const deps = mockDeps({
      answers: {
        find: vi.fn().mockResolvedValue({ id: 1 }),
        insertIdempotent: vi.fn(),
      } as unknown as ProviderJobDeps['answers'],
    });
    await processProviderJob({ runId: 1, questionId: 9, provider: 'openai' }, deps);
    expect(deps.answers.insertIdempotent).not.toHaveBeenCalled();
    expect(deps.extractionQueue.add).toHaveBeenCalledWith(
      'extract',
      { answerId: 1 },
      { jobId: 'extract-1' },
    );
  });

  it('does not increment usage when insert conflicts', async () => {
    const deps = mockDeps({
      answers: {
        find: vi.fn().mockResolvedValue(undefined),
        insertIdempotent: vi.fn().mockResolvedValue(undefined),
      } as unknown as ProviderJobDeps['answers'],
    });
    await processProviderJob({ runId: 1, questionId: 9, provider: 'openai' }, deps);
    expect(deps.usage.addSuccess).not.toHaveBeenCalled();
    expect(deps.citations.insertMany).not.toHaveBeenCalled();
  });

  it('writes answer, citations, and usage on first success', async () => {
    const deps = mockDeps();
    await processProviderJob({ runId: 1, questionId: 9, provider: 'openai' }, deps);
    expect(deps.answers.insertIdempotent).toHaveBeenCalledOnce();
    expect(deps.citations.insertMany).toHaveBeenCalledWith(42, [
      { url: 'https://hubspot.com', title: 'HubSpot', startIndex: 0, endIndex: 7 },
    ]);
    expect(deps.usage.addSuccess).toHaveBeenCalledOnce();
    expect(deps.extractionQueue.add).toHaveBeenCalledWith(
      'extract',
      { answerId: 42 },
      { jobId: 'extract-42' },
    );
  });

  it('records failure usage on permanent errors without retrying', async () => {
    const adapter: AIProvider = {
      slug: 'openai',
      ask: vi.fn().mockRejectedValue(new PermanentError('nope')),
    };
    const deps = mockDeps({
      registry: new Map([['openai', adapter]]),
      usage: {
        addSuccess: vi.fn(),
        addFailure: vi.fn().mockResolvedValue({
          successCount: 0,
          failureCount: 1,
          alertSent: false,
        }),
        markAlertSent: vi.fn(),
      } as unknown as ProviderJobDeps['usage'],
    });
    await processProviderJob({ runId: 1, questionId: 9, provider: 'openai' }, deps);
    expect(deps.usage.addFailure).toHaveBeenCalledOnce();
    expect(deps.answers.insertIdempotent).not.toHaveBeenCalled();
  });
});
