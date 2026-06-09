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
    95,
    40 + wordCount * 0.9 + Math.min(sentenceCount, 4) * 4 + (hasEvidence ? 7 : 0)
  );
  const keywordHits = technicalKeywords[type].filter((k) => lower.includes(k)).length;
  const technicalClarity = Math.min(
    95,
    35 + keywordHits * 7 + (lower.includes("because") ? 7 : 0) + (hasTradeoff ? 8 : 0)
  );
  const completeness = Math.min(95, 30 + Math.min(wordCount, 120) * 0.5 + (hasEvidence ? 8 : 0));
  const brevityPenalty = wordCount < 12 ? 12 : 0;
  const fillerUsage = Math.max(30, 100 - fillerCount * 6 - brevityPenalty);

  const difficultyBonus = difficulty === "hard" ? 5 : difficulty === "easy" ? -3 : 0;
  const overall = Math.round(
    (communication + technicalClarity + confidence + completeness + fillerUsage) / 5 + difficultyBonus
  );

  return {
    communication: Math.round(communication),
    technicalClarity: Math.round(technicalClarity),
    confidence: Math.round(confidence),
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
