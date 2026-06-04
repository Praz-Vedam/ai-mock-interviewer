"use client";

import { create } from "zustand";
import {
  DifficultyLevel,
  EvaluationScore,
  FillerTimelineEntry,
  InterviewRoundStage,
  InterviewType,
  ModelProvider,
  TranscriptEntry,
  TurnRubricFeedback,
} from "@/types/interview";
import { FILLER_WORDS } from "@/utils/filler-words";

interface InterviewState {
  interviewType: InterviewType;
  difficulty: DifficultyLevel;
  modelProvider: ModelProvider;
  strictMode: boolean;
  roundStage: InterviewRoundStage;
  isRecording: boolean;
  isAiSpeaking: boolean;
  isProcessing: boolean;
  elapsedSeconds: number;
  confidence: number;
  questionIndex: number;
  totalQuestions: number;
  fillerWords: Record<string, number>;
  fillerTimeline: FillerTimelineEntry[];
  transcript: TranscriptEntry[];
  interimText: string;
  resumeText: string;
  score?: EvaluationScore;
  lastTurnRubric?: TurnRubricFeedback;
  lastResponseStart: number;
  pauseCount: number;

  setInterviewType: (type: InterviewType) => void;
  setDifficulty: (d: DifficultyLevel) => void;
  setModelProvider: (provider: ModelProvider) => void;
  setStrictMode: (enabled: boolean) => void;
  setRoundStage: (stage: InterviewRoundStage) => void;
  setRecording: (value: boolean) => void;
  setAiSpeaking: (value: boolean) => void;
  setProcessing: (value: boolean) => void;
  tickTimer: () => void;
  setConfidence: (value: number) => void;
  addFillerWord: (word: string) => void;
  pushTranscript: (entry: Omit<TranscriptEntry, "id" | "timestamp">) => void;
  setInterimText: (text: string) => void;
  setScore: (score: EvaluationScore) => void;
  setLastTurnRubric: (rubric: TurnRubricFeedback | undefined) => void;
  setResumeText: (text: string) => void;
  incrementQuestion: () => void;
  markResponseStart: () => void;
  incrementPause: () => void;
  reset: () => void;
}

const baseFiller = Object.fromEntries(FILLER_WORDS.map((w) => [w, 0]));

const initialState = {
  interviewType: "hr" as InterviewType,
  difficulty: "medium" as DifficultyLevel,
  modelProvider: "auto" as ModelProvider,
  strictMode: false,
  roundStage: "intro" as InterviewRoundStage,
  isRecording: false,
  isAiSpeaking: false,
  isProcessing: false,
  elapsedSeconds: 0,
  confidence: 72,
  questionIndex: 0,
  totalQuestions: 8,
  fillerWords: { ...baseFiller },
  fillerTimeline: [] as FillerTimelineEntry[],
  transcript: [] as TranscriptEntry[],
  interimText: "",
  resumeText: "",
  score: undefined as EvaluationScore | undefined,
  lastTurnRubric: undefined as TurnRubricFeedback | undefined,
  lastResponseStart: Date.now(),
  pauseCount: 0,
};

export const useInterviewStore = create<InterviewState>((set) => ({
  ...initialState,

  setInterviewType: (interviewType) => set({ interviewType }),
  setDifficulty: (difficulty) => set({ difficulty }),
  setModelProvider: (modelProvider) => set({ modelProvider }),
  setStrictMode: (strictMode) => set({ strictMode }),
  setRoundStage: (roundStage) => set({ roundStage }),
  setRecording: (isRecording) => set({ isRecording }),
  setAiSpeaking: (isAiSpeaking) => set({ isAiSpeaking }),
  setProcessing: (isProcessing) => set({ isProcessing }),
  tickTimer: () => set((s) => ({ elapsedSeconds: s.elapsedSeconds + 1 })),
  setConfidence: (confidence) => set({ confidence }),
  addFillerWord: (word) =>
    set((s) => ({
      fillerWords: { ...s.fillerWords, [word]: (s.fillerWords[word] ?? 0) + 1 },
      fillerTimeline: [...s.fillerTimeline, { word, timestamp: Date.now() }],
    })),
  pushTranscript: (entry) =>
    set((s) => ({
      transcript: [
        ...s.transcript,
        { ...entry, id: crypto.randomUUID(), timestamp: Date.now() },
      ],
      interimText: "",
    })),
  setInterimText: (interimText) => set({ interimText }),
  setScore: (score) => set({ score }),
  setLastTurnRubric: (lastTurnRubric) => set({ lastTurnRubric }),
  setResumeText: (resumeText) => set({ resumeText }),
  incrementQuestion: () => set((s) => ({ questionIndex: s.questionIndex + 1 })),
  markResponseStart: () => set({ lastResponseStart: Date.now() }),
  incrementPause: () => set((s) => ({ pauseCount: s.pauseCount + 1 })),
  reset: () => set({ ...initialState, fillerWords: { ...baseFiller } }),
}));
