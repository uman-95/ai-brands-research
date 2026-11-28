import {
  analyticsListSchema,
  providerListSchema,
  providerUsageListSchema,
  questionListSchema,
  questionSchema,
  runListSchema,
  runSchema,
  seedQuestionsResponseSchema,
} from '@ai-brands/shared';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

async function request(path: string, init?: RequestInit): Promise<unknown> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'content-type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });
  if (response.status === 204) {
    return null;
  }
  const json: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof json === 'object' && json !== null && 'error' in json
        ? JSON.stringify((json as { error: unknown }).error)
        : response.statusText;
    throw new Error(message);
  }
  return json;
}

export const api = {
  questions: {
    list: async () => questionListSchema.parse(await request('/questions')),
    create: async (text: string) =>
      questionSchema.parse(await request('/questions', { method: 'POST', body: JSON.stringify({ text }) })),
    update: async (id: number, text: string) =>
      questionSchema.parse(
        await request(`/questions/${id}`, { method: 'PATCH', body: JSON.stringify({ text }) }),
      ),
    remove: async (id: number) => request(`/questions/${id}`, { method: 'DELETE' }),
    seed: async () => seedQuestionsResponseSchema.parse(await request('/questions/seed', { method: 'POST' })),
  },
  providers: {
    list: async () => providerListSchema.parse(await request('/providers')),
    setEnabled: async (slug: string, enabled: boolean) =>
      request(`/providers/${slug}`, { method: 'PATCH', body: JSON.stringify({ enabled }) }),
    usage: async () => providerUsageListSchema.parse(await request('/providers/usage')),
  },
  runs: {
    list: async () => runListSchema.parse(await request('/runs')),
    get: async (id: number) => runSchema.parse(await request(`/runs/${id}`)),
    start: async () => runSchema.parse(await request('/runs', { method: 'POST' })),
  },
  analytics: {
    list: async (query: { provider?: string; from?: string; to?: string }) => {
      const params = new URLSearchParams();
      if (query.provider) params.set('provider', query.provider);
      if (query.from) params.set('from', query.from);
      if (query.to) params.set('to', query.to);
      const suffix = params.size > 0 ? `?${params.toString()}` : '';
      return analyticsListSchema.parse(await request(`/analytics${suffix}`));
    },
  },
};
