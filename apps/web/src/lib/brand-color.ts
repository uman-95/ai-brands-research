const brandTextColors = [
  '#e11d48',
  '#c026d3',
  '#7c3aed',
  '#2563eb',
  '#0891b2',
  '#0d9488',
  '#059669',
  '#65a30d',
  '#ca8a04',
  '#ea580c',
  '#dc2626',
  '#be185d',
  '#4f46e5',
  '#0369a1',
] as const;

export function brandTextColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return brandTextColors[hash % brandTextColors.length] ?? '#2563eb';
}
