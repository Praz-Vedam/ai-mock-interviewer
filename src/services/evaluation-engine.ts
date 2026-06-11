import {
  DifficultyLevel,
  EvaluationScore,
  InterviewRoundStage,
  InterviewType,
  TurnRubricFeedback,
} from "@/types/interview";

interface EvaluateInput {
  text: string;
  confidence: number;
  fillerCount: number;
  type: InterviewType;
  difficulty: DifficultyLevel;
}

const technicalKeywords: Record<InterviewType, string[]> = {
  hr: ["team", "lead", "result", "impact", "learned", "challenge", "because"],
  dsa: ["complexity", "algorithm", "array", "tree", "graph", "hash", "optimize", "O("],
  "system-design": ["scale", "cache", "database", "replica", "shard", "latency", "throughput", "availability"],
  resume: ["project", "built", "shipped", "team", "technology", "impact", "metric"],
  vsat: [
    "step",
    "formula",
    "equation",
    "therefore",
    "probability",
    "prove",
    "pattern",
    "project",
    "vedam",
    "percentile",
    "because",
  ],
};

export function evaluateAnswer(input: EvaluateInput): EvaluationScore {
  const { text, confidence, fillerCount, type, difficulty } = input;
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  const lower = text.toLowerCase();
  const sentenceCount = text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
  const hasEvidence = /\b(for example|for instance|we measured|resulted in|increased|reduced|%\b|\d+)\b/i.test(
    text
  );
  const hasTradeoff = /\b(trade-?off|however|but|on the other hand|constraint|limitation)\b/i.test(
    lower
  );

  const communication = Math.min(
    100,
    38 + wordCount * 0.85 + Math.min(sentenceCount, 4) * 5 + (hasEvidence ? 8 : 0)
  );
  const keywordHits = technicalKeywords[type].filter((k) => lower.includes(k)).length;
  const technicalAccuracy = Math.min(
    100,
    34 + keywordHits * 8 + (lower.includes("because") ? 6 : 0) + (hasTradeoff ? 10 : 0)
  );
  const reasoning = Math.min(
    100,
    30 +
      Math.min(sentenceCount, 5) * 8 +
      (hasTradeoff ? 10 : 0) +
      (/\b(first|then|finally|step|therefore|hence|so)\b/i.test(lower) ? 8 : 0)
  );
  const completeness = Math.min(100, 28 + Math.min(wordCount, 120) * 0.55 + (hasEvidence ? 10 : 0));
  const brevityPenalty = wordCount < 12 ? 12 : 0;
  const fillerUsage = Math.max(25, 100 - fillerCount * 6 - brevityPenalty);

  const difficultyBonus = difficulty === "hard" ? 5 : difficulty === "easy" ? -3 : 0;
  const overall = Math.round(
    (communication + technicalAccuracy + confidence + reasoning + completeness + fillerUsage) /
      6 +
      difficultyBonus
  );

  return {
    communication: Math.round(communication),
    technicalAccuracy: Math.round(technicalAccuracy),
    confidence: Math.round(confidence),
    reasoning: Math.round(reasoning),
    completeness: Math.round(completeness),
    fillerUsage: Math.round(fillerUsage),
    overall: Math.min(99, Math.max(40, overall)),
  };
}

export function getScoreLabel(score: number): string {
  if (score >= 90) return "Exceptional";
  if (score >= 80) return "Strong";
  if (score >= 70) return "Good";
  if (score >= 60) return "Fair";
  return "Needs Work";
}

export function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-400";
  if (score >= 65) return "text-cyan-400";
  return "text-amber-400";
}

export function evaluateTurnRubric(input: {
  text: string;
  type: InterviewType;
  stage: InterviewRoundStage;
  fillerCount: number;
}): TurnRubricFeedback {
  const { text, type, stage, fillerCount } = input;
  const lower = text.toLowerCase();
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  const hasEvidence = /\b(\d+|%|impact|result|increased|reduced|measured)\b/i.test(text);
  const hasStructure = /\b(first|then|finally|because|therefore|trade-?off)\b/i.test(lower);
  const hasTechnicalDepth =
    type === "hr"
      ? /\b(stakeholder|ownership|outcome|conflict|alignment)\b/i.test(lower)
      : type === "vsat"
        ? /\b(step|formula|equation|prove|therefore|probability|derivative|matrix|sequence|pattern|substitut)\b/i.test(
            lower
          )
        : /\b(complexity|latency|throughput|scale|cache|database|edge case|optimization)\b/i.test(
            lower
          );

  const strengths: string[] = [];
  const gaps: string[] = [];

  if (wordCount >= 35) strengths.push("Good response depth");
  else gaps.push("Answer is short; expand with more specifics");

  if (hasEvidence) strengths.push("Uses evidence or measurable impact");
  else gaps.push("Add numbers or outcomes to strengthen credibility");

  if (hasStructure) strengths.push("Shows structured reasoning");
  else gaps.push("Use a clearer structure (situation -> action -> result)");

  if (hasTechnicalDepth) strengths.push("Demonstrates domain depth");
  else gaps.push("Increase technical depth and trade-off discussion");

  if (fillerCount > 2) gaps.push("Reduce filler words for stronger delivery");

  const score = Math.max(35, Math.min(97, 55 + strengths.length * 10 - gaps.length * 4));
  const probeByStage: Record<InterviewRoundStage, string> = {
    intro: "Give a concise context and your most relevant contribution.",
    "deep-dive": "What exact trade-off did you choose and why was it correct?",
    "cross-questioning": "Defend your approach under failure or edge-case pressure.",
    "wrap-up": "What would you improve if you had one more iteration?",
  };

  return {
    stage,
    score,
    strengths: strengths.slice(0, 3),
    gaps: gaps.slice(0, 3),
    probe: probeByStage[stage],
  };
}

export function summarizeScore(score: EvaluationScore): string {
  const dimensions = [
    score.technicalAccuracy,
    score.communication,
    score.confidence,
    score.reasoning,
    score.completeness,
  ];
  const average = Math.round(dimensions.reduce((sum, value) => sum + value, 0) / dimensions.length);
  if (average >= 85) return "Excellent";
  if (average >= 72) return "Strong";
  if (average >= 60) return "Solid";
  return "Needs Work";
}

export interface VsatScoring {
  answerScore: number;
  imageScore: number;
  totalScore: number;
  isMathOrAptitude: boolean;
  requiresHandwriting: boolean;
}

export function calculateVsatScore(
  answerEvaluation: { voiceScore: number; confidence: number },
  imageVerification?: { score: number }
): VsatScoring {
  const isMathOrAptitude = imageVerification !== undefined;
  const answerScore = Math.min(2, Math.max(0, Math.round(answerEvaluation.voiceScore * 2)));
  const imageScore = isMathOrAptitude
    ? imageVerification?.score ?? 0
    : 0;

  return {
    answerScore,
    imageScore,
    totalScore: answerScore + imageScore,
    isMathOrAptitude,
    requiresHandwriting: isMathOrAptitude,
  };
}
