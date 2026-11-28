export const providerSlugs = ['openai', 'gemini', 'claude', 'perplexity'] as const;

export type ProviderSlug = (typeof providerSlugs)[number];

export const providerDisplayNames: Record<ProviderSlug, string> = {
  openai: 'OpenAI',
  gemini: 'Gemini',
  claude: 'Claude',
  perplexity: 'Perplexity',
};

export function isProviderSlug(value: string): value is ProviderSlug {
  return (providerSlugs as readonly string[]).includes(value);
}

export function providerDisplayName(slug: ProviderSlug): string {
  return providerDisplayNames[slug];
}
