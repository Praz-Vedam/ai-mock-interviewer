export const FILLER_WORDS = ["um", "uh", "like", "actually", "basically"] as const;

export type FillerWord = (typeof FILLER_WORDS)[number];

export function detectFillerWords(text: string): Record<FillerWord, number> {
  const lower = text.toLowerCase();
  const counts = {} as Record<FillerWord, number>;

  FILLER_WORDS.forEach((word) => {
    counts[word] = (lower.match(new RegExp(`\\b${word}\\b`, "g")) || []).length;
  });

  return counts;
}

export function totalFillerCount(counts: Record<string, number>): number {
  return Object.values(counts).reduce((sum, n) => sum + n, 0);
}
