import { z } from 'zod';

const mentionsSchema = z.object({
  brands: z.array(
    z.object({
      name: z.string().min(1),
      rank: z.number().int().positive(),
      startIndex: z.number().int().nonnegative().nullable(),
      endIndex: z.number().int().nonnegative().nullable(),
    }),
  ),
});

export type ParsedMention = {
  brandName: string;
  rank: number;
  startIndex: number | null;
  endIndex: number | null;
};

export function parseMentionsPayload(raw: unknown): ParsedMention[] {
  const parsed = mentionsSchema.parse(raw);
  return parsed.brands.map((brand) => ({
    brandName: brand.name,
    rank: brand.rank,
    startIndex: brand.startIndex,
    endIndex: brand.endIndex,
  }));
}
