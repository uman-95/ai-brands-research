export const providerSlugs = ['openai', 'gemini', 'claude', 'perplexity'] as const;

export type ProviderSlug = (typeof providerSlugs)[number];

export function isProviderSlug(value: string): value is ProviderSlug {
  return (providerSlugs as readonly string[]).includes(value);
}
