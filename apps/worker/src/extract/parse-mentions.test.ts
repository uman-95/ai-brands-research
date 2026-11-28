import { describe, expect, it } from 'vitest';
import { parseMentionsPayload } from './parse-mentions.js';

describe('parseMentionsPayload', () => {
  it('maps ranked brands from structured extraction JSON', () => {
    const mentions = parseMentionsPayload({
      brands: [
        { name: 'HubSpot', rank: 1, startIndex: 0, endIndex: 7 },
        { name: 'Pipedrive', rank: 2, startIndex: 40, endIndex: 49 },
      ],
    });
    expect(mentions[0]?.brandName).toBe('HubSpot');
    expect(mentions[1]?.rank).toBe(2);
  });
});
