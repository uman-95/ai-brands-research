import { describe, expect, it } from 'vitest';
import { brandTextColor } from './brand-color';

describe('brandTextColor', () => {
  it('returns a stable color for the same brand name', () => {
    expect(brandTextColor('SEY Coffee')).toBe(brandTextColor('SEY Coffee'));
  });

  it('varies color across different brand names', () => {
    const colors = new Set(['SEY Coffee', 'La Cabra', 'Orgain', 'Google'].map(brandTextColor));
    expect(colors.size).toBeGreaterThan(1);
  });
});
