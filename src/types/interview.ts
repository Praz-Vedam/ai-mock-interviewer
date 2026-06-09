export type InterviewType = "hr" | "dsa" | "system-design" | "resume" | "vsat";

export type TranscriptRole = "candidate" | "interviewer" | "system";

export type DifficultyLevel = "easy" | "medium" | "hard";
export type ModelProvider = "auto" | "ollama" | "grok" | "groq" | "huggingface";
export type InterviewRoundStage = "intro" | "deep-dive" | "cross-questioning" | "wrap-up";

export interface TranscriptEntry {
  id: string;
  role: TranscriptRole;
  text: string;
  timestamp: number;
  isInterim?: boolean;
}

export interface EvaluationScore {
  communication: number;
  technicalClarity: number;
  confidence: number;
  completeness: number;
  fillerUsage: number;
  overall: number;
}

export interface FillerTimelineEntry {
  word: string;
  timestamp: number;
}

export interface PastInterview {
  id: string;
  type: InterviewType;
  title: string;
  score: number;
  date: string;
  duration: string;
  confidence: number;
}

export interface AnalyticsSummary {
  totalInterviews: number;
  averageScore: number;
  confidenceTrend: number;
  hoursPracticed: number;
}

export interface InterviewConfig {
  type: InterviewType;
  difficulty: DifficultyLevel;
  resumeText?: string;
  totalQuestions: number;
}

export interface TurnRubricFeedback {
  stage: InterviewRoundStage;
  score: number;
  strengths: string[];
  gaps: string[];
  probe: string;
}

export interface TurnFeedbackContext {
  score: number;
  strengths: string[];
  gaps: string[];
  probe: string;
}
