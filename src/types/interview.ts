export type InterviewType = "hr" | "dsa" | "system-design" | "resume" | "vsat";

export type TranscriptRole = "candidate" | "interviewer" | "system";

export type DifficultyLevel = "easy" | "medium" | "hard";
export type ModelProvider = "auto" | "ollama" | "grok" | "groq" | "huggingface";
export type InterviewRoundStage = "intro" | "deep-dive" | "cross-questioning" | "wrap-up";

export enum VSATInterviewStage {
  INTRO = "INTRO",
  QUESTION = "QUESTION",
  FOLLOWUP = "FOLLOWUP",
  WAITING_FOR_IMAGE = "WAITING_FOR_IMAGE",
  VISION_EVALUATION = "VISION_EVALUATION",
  QUESTION_EVALUATION = "QUESTION_EVALUATION",
  NEXT_QUESTION = "NEXT_QUESTION",
  INTERVIEW_COMPLETE = "INTERVIEW_COMPLETE",
}

export type VSATQuestionCategory =
  | "introduction"
  | "mathematics"
  | "aptitude"
  | "logical-reasoning"
  | "general-knowledge";

export interface TranscriptEntry {
  id: string;
  role: TranscriptRole;
  text: string;
  timestamp: number;
  isInterim?: boolean;
}

export interface EvaluationScore {
  technicalAccuracy: number;
  communication: number;
  confidence: number;
  reasoning: number;
  completeness: number;
  fillerUsage: number;
  overall: number;
}

export type VerificationMode = "handwritten" | "whiteboard";

export interface VerificationResult {
  id: string;
  mode: VerificationMode;
  model: string;
  verified: boolean;
  answerScore: number;
  imageScore?: number;
  reasoningScore: number;
  totalScore: number;
  confidence: number;
  observedItems: string[];
  missingItems: string[];
  ignoredText?: string;
  feedback: string;
  capturedImage?: string;
  imageDataUrl?: string;
  mimeType?: string;
  createdAt: number;
}

export interface VSATQuestionScore {
  questionNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  question: string;
  category: VSATQuestionCategory;
  candidateAnswer: string;
  followupAnswer: string;
  answerScore?: number;
  workingScore?: number;
  totalScore?: number;
  feedback?: string;
  verification?: VerificationResult;
}

export interface InterviewTurnAnalysis {
  id: string;
  question: string;
  candidateAnswer: string;
  followupAnswer?: string;
  aiFollowUp: string;
  stage: InterviewRoundStage;
  fillerCount: number;
  confidence: number;
  score: EvaluationScore;
  verification?: VerificationResult;
  createdAt: number;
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

  verification?: VerificationResult;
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

export interface InterviewReport {
  id: string;
  type: InterviewType;
  title: string;
  difficulty: DifficultyLevel;
  provider: ModelProvider;
  startedAt: number;
  updatedAt: number;
  endedAt?: number;
  durationSeconds: number;
  score: EvaluationScore;
  confidence: number;
  questionCount: number;
  transcriptPreview: string;
  verificationResults: VerificationResult[];
  turns: InterviewTurnAnalysis[];
  resumeText?: string;
  strictMode: boolean;
}
