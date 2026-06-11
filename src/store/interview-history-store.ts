"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  DifficultyLevel,
  EvaluationScore,
  InterviewReport,
  InterviewTurnAnalysis,
  InterviewType,
  ModelProvider,
  VerificationResult,
} from "@/types/interview";

interface StartSessionInput {
  type: InterviewType;
  difficulty: DifficultyLevel;
  provider: ModelProvider;
  strictMode: boolean;
  resumeText?: string;
}

interface UpdateSessionInput {
  id: string;
  currentTime?: number;
  title?: string;
  confidence?: number;
  score?: EvaluationScore;
  turn?: InterviewTurnAnalysis;
  verification?: VerificationResult;
  transcriptPreview?: string;
}

interface InterviewHistoryState {
  sessions: InterviewReport[];
  activeSessionId: string | null;
  startSession: (input: StartSessionInput) => string;
  updateSession: (input: UpdateSessionInput) => void;
  attachVerificationToLatestTurn: (input: {
    id: string;
    verification: VerificationResult;
  }) => void;
  endSession: (id?: string) => void;
  clearSessions: () => void;
}

function buildReportTitle(type: InterviewType, difficulty: DifficultyLevel): string {
  const label: Record<InterviewType, string> = {
    hr: "HR Interview",
    dsa: "DSA Interview",
    "system-design": "System Design Interview",
    resume: "Resume Interview",
    vsat: "VSAT Interview",
  };

  return `${label[type]} · ${difficulty}`;
}

function initialScore(): EvaluationScore {
  return {
    technicalAccuracy: 0,
    communication: 0,
    confidence: 0,
    reasoning: 0,
    completeness: 0,
    fillerUsage: 0,
    overall: 0,
  };
}

export function createEmptyReport(
  input: StartSessionInput & { id: string; startedAt: number }
): InterviewReport {
  return {
    id: input.id,
    type: input.type,
    title: buildReportTitle(input.type, input.difficulty),
    difficulty: input.difficulty,
    provider: input.provider,
    startedAt: input.startedAt,
    updatedAt: input.startedAt,
    durationSeconds: 0,
    score: initialScore(),
    confidence: 0,
    questionCount: 0,
    transcriptPreview: "",
    verificationResults: [],
    turns: [],
    resumeText: input.resumeText,
    strictMode: input.strictMode,
  };
}

function computePreview(transcriptPreview?: string, turn?: InterviewTurnAnalysis): string {
  if (transcriptPreview?.trim()) return transcriptPreview.trim().slice(0, 140);
  if (turn?.candidateAnswer?.trim()) return turn.candidateAnswer.trim().slice(0, 140);
  return "";
}

export const useInterviewHistoryStore = create<InterviewHistoryState>()(
  persist(
    (set, get) => ({
      sessions: [],
      activeSessionId: null,
      startSession: (input) => {
        const id = crypto.randomUUID();
        const startedAt = Date.now();
        const report = createEmptyReport({ ...input, id, startedAt });

        set((state) => ({
          activeSessionId: id,
          sessions: [report, ...state.sessions].slice(0, 50),
        }));

        return id;
      },
      updateSession: ({ id, currentTime, title, confidence, score, turn, verification, transcriptPreview }) => {
        set((state) => ({
          sessions: state.sessions.map((session) => {
            if (session.id !== id) return session;

            const turns = turn
              ? [turn, ...session.turns.filter((existing) => existing.id !== turn.id)]
              : session.turns;
            const verificationResults = verification
              ? [verification, ...session.verificationResults.filter((item) => item.id !== verification.id)]
              : session.verificationResults;
            const nextScore = score ?? session.score;
            const nextConfidence = confidence ?? session.confidence;
            const nextUpdatedAt = currentTime ?? Date.now();
            const nextPreview = computePreview(transcriptPreview ?? session.transcriptPreview, turn ?? undefined);

            return {
              ...session,
              title: title ?? session.title,
              updatedAt: nextUpdatedAt,
              confidence: nextConfidence,
              score: nextScore,
              transcriptPreview: nextPreview,
              questionCount: turns.length,
              turns,
              verificationResults,
              durationSeconds: Math.max(
                session.durationSeconds,
                Math.max(0, Math.round((nextUpdatedAt - session.startedAt) / 1000))
              ),
            };
          }),
        }));
      },
      attachVerificationToLatestTurn: ({ id, verification }) => {
        set((state) => ({
          sessions: state.sessions.map((session) => {
            if (session.id !== id) return session;
            const latestTurn = session.turns[0];
            if (!latestTurn) return session;

            const updatedLatestTurn = {
              ...latestTurn,
              verification,
            };

            return {
              ...session,
              updatedAt: Date.now(),
              verificationResults: [
                verification,
                ...session.verificationResults.filter((item) => item.id !== verification.id),
              ],
              turns: [updatedLatestTurn, ...session.turns.slice(1)],
              questionCount: Math.max(session.questionCount, session.turns.length),
              durationSeconds: Math.max(
                session.durationSeconds,
                Math.max(0, Math.round((Date.now() - session.startedAt) / 1000))
              ),
              transcriptPreview: computePreview(session.transcriptPreview, updatedLatestTurn),
            };
          }),
        }));
      },
      endSession: (id) => {
        const sessionId = id ?? get().activeSessionId;
        if (!sessionId) return;

        set((state) => ({
          activeSessionId:
            state.activeSessionId === sessionId ? null : state.activeSessionId,
          sessions: state.sessions.map((session) =>
            session.id === sessionId
              ? {
                  ...session,
                  endedAt: Date.now(),
                  updatedAt: Date.now(),
                  durationSeconds: Math.max(
                    session.durationSeconds,
                    Math.max(0, Math.round((Date.now() - session.startedAt) / 1000))
                  ),
                }
              : session
          ),
        }));
      },
      clearSessions: () => set({ sessions: [], activeSessionId: null }),
    }),
    {
      name: "interview-history-store-v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
