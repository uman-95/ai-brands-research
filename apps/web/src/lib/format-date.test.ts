import { describe, expect, it } from 'vitest';
import { formatListingDate } from './format-date';

describe('formatListingDate', () => {
  it('formats on-the-hour times like 1st Sep 2026 9 PM', () => {
    expect(formatListingDate('2026-09-01T21:00:00')).toBe('1st Sep 2026 9 PM');
  });

  it('keeps minutes when they are not zero', () => {
    expect(formatListingDate('2026-09-01T21:26:00')).toBe('1st Sep 2026 9:26 PM');
  });
});
