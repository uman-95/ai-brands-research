import type { AnalyticsGroup } from './group-analytics';

export const analyticsSearchMinLength = 2;

export function filterAnalyticsGroups(groups: AnalyticsGroup[], rawQuery: string): AnalyticsGroup[] {
  const query = rawQuery.trim().toLowerCase();
  if (query.length < analyticsSearchMinLength) {
    return groups;
  }
  return groups.filter(
    (group) =>
      group.questionText.toLowerCase().includes(query) ||
      group.brands.some((brand) => brand.name.toLowerCase().includes(query)),
  );
}
