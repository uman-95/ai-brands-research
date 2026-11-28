import type { AnalyticsRow, ProviderSlug } from '@ai-brands/shared';

export type AnalyticsBrandPill = {
  name: string;
  rank: number;
};

export type AnalyticsCitation = {
  url: string;
  title: string;
};

export type AnalyticsGroup = {
  runId: number;
  questionId: number;
  questionText: string;
  provider: ProviderSlug;
  date: string;
  brands: AnalyticsBrandPill[];
  citations: AnalyticsCitation[];
};

export function groupAnalyticsRows(items: AnalyticsRow[]): AnalyticsGroup[] {
  const groups = new Map<string, AnalyticsGroup>();

  for (const row of items) {
    const key = `${row.runId}:${row.questionId}:${row.provider}`;
    const existing = groups.get(key);
    if (!existing) {
      groups.set(key, {
        runId: row.runId,
        questionId: row.questionId,
        questionText: row.questionText,
        provider: row.provider,
        date: row.date,
        brands: [{ name: row.brandName, rank: row.rank }],
        citations: [...row.citations],
      });
      continue;
    }
    if (!existing.brands.some((brand) => brand.name === row.brandName && brand.rank === row.rank)) {
      existing.brands.push({ name: row.brandName, rank: row.rank });
    }
    for (const citation of row.citations) {
      if (!existing.citations.some((item) => item.url === citation.url)) {
        existing.citations.push(citation);
      }
    }
  }

  return [...groups.values()]
    .map((group) => ({
      ...group,
      brands: [...group.brands].sort((a, b) => a.rank - b.rank),
    }))
    .sort((a, b) => b.runId - a.runId || a.questionId - b.questionId);
}
