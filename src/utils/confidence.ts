interface ConfidenceInput {
  wordCount: number;
  responseLatencyMs: number;
  pauseCount: number;
  fillerCount: number;
  wordsPerMinute: number;
}

export function computeConfidenceScore(input: ConfidenceInput): number {
  const {
    wordCount,
    responseLatencyMs,
    pauseCount,
    fillerCount,
    wordsPerMinute,
  } = input;

  let score = 72;

  // Fluency: optimal WPM range 120–160
  if (wordsPerMinute >= 100 && wordsPerMinute <= 170) score += 12;
  else if (wordsPerMinute >= 80) score += 6;
  else score -= 8;

  // Response length
  if (wordCount >= 30) score += 8;
  else if (wordCount >= 15) score += 4;
  else score -= 6;

  // Latency: faster thoughtful responses score higher
  if (responseLatencyMs < 3000) score += 4;
  else if (responseLatencyMs > 8000) score -= 6;

  // Pauses
  score -= Math.min(pauseCount * 3, 15);

  // Filler words
  score -= Math.min(fillerCount * 4, 20);

  return Math.max(35, Math.min(98, Math.round(score)));
}

export function estimateWordsPerMinute(wordCount: number, durationSeconds: number): number {
  if (durationSeconds <= 0) return 0;
  return Math.round((wordCount / durationSeconds) * 60);
}
