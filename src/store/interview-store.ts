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
  VSATInterviewStage,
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
  showCameraVerification: boolean;
  cameraVerificationMode?: "handwritten" | "whiteboard";
  lastQuestionRequiresHandwriting: boolean;
  currentQuestionNumber?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  isFollowUpStage: boolean;
  questionsCompleted: number;
  vsatStage?: VSATInterviewStage;
  verificationPending: boolean;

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
  showCameraPanel: (mode: "handwritten" | "whiteboard") => void;
  hideCameraPanel: () => void;
  setLastQuestionRequiresHandwriting: (value: boolean) => void;
  setCurrentQuestionNumber: (num: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | undefined) => void;
  moveToFollowUp: () => void;
  moveToNextQuestion: () => void;
  resetSession: () => void;
  reset: () => void;
  setVsatStage: (stage: VSATInterviewStage | undefined) => void;
  setVerificationPending: (pending: boolean) => void;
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
  showCameraVerification: false,
  cameraVerificationMode: undefined as "handwritten" | "whiteboard" | undefined,
  lastQuestionRequiresHandwriting: false,
  currentQuestionNumber: undefined as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | undefined,
  isFollowUpStage: false,
  questionsCompleted: 0,
  vsatStage: undefined as VSATInterviewStage | undefined,
  verificationPending: false,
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
    set((s) => {
      const isDuplicate =
        s.transcript.at(-1)?.role === entry.role &&
        s.transcript.at(-1)?.text.trim() === entry.text.trim() &&
        Date.now() - (s.transcript.at(-1)?.timestamp ?? 0) < 1500;
      const newTranscript = isDuplicate
        ? s.transcript
        : [
            ...s.transcript,
            { ...entry, id: crypto.randomUUID(), timestamp: Date.now() },
          ];
      console.log("[STORE] pushTranscript", {
        role: entry.role,
        textLength: entry.text.length,
        isDuplicate,
        transcriptLengthBefore: s.transcript.length,
        transcriptLengthAfter: newTranscript.length,
        latestItem: newTranscript.at(-1),
      });
      return {
        transcript: newTranscript,
        interimText: "",
      };
    }),
  setInterimText: (interimText) => {
    console.log("[STORE] setInterimText", { interimText });
    set({ interimText });
  },
  setScore: (score) => set({ score }),
  setLastTurnRubric: (lastTurnRubric) => set({ lastTurnRubric }),
  setResumeText: (resumeText) => set({ resumeText }),
  incrementQuestion: () => set((s) => ({ questionIndex: s.questionIndex + 1 })),
  markResponseStart: () => set({ lastResponseStart: Date.now() }),
  incrementPause: () => set((s) => ({ pauseCount: s.pauseCount + 1 })),
  showCameraPanel: (mode) => set({ showCameraVerification: true, cameraVerificationMode: mode }),
  hideCameraPanel: () => set({ showCameraVerification: false, cameraVerificationMode: undefined }),
  setLastQuestionRequiresHandwriting: (value) => set({ lastQuestionRequiresHandwriting: value }),
  setCurrentQuestionNumber: (num) => set({ currentQuestionNumber: num }),
  moveToFollowUp: () => set({ isFollowUpStage: true }),
  moveToNextQuestion: () =>
    set((s) => ({
      isFollowUpStage: false,
      questionsCompleted: s.questionsCompleted + 1,
    })),
  resetSession: () =>
    set((s) => {
      console.log("[STORE] resetSession", {
        transcriptLengthBefore: s.transcript.length,
        interimTextBefore: s.interimText,
      });
      const newState = {
        isRecording: false,
        isAiSpeaking: false,
        isProcessing: false,
        elapsedSeconds: 0,
        confidence: 72,
        questionIndex: 0,
        fillerWords: { ...baseFiller },
        fillerTimeline: [],
        transcript: [],
        interimText: "",
        score: undefined,
        lastTurnRubric: undefined,
        lastResponseStart: Date.now(),
        pauseCount: 0,
        roundStage: "intro" as InterviewRoundStage,
        interviewType: s.interviewType,
        difficulty: s.difficulty,
        modelProvider: s.modelProvider,
        strictMode: s.strictMode,
        resumeText: s.resumeText,
        showCameraVerification: false,
        cameraVerificationMode: undefined,
        lastQuestionRequiresHandwriting: false,
        currentQuestionNumber: undefined,
        isFollowUpStage: false,
        questionsCompleted: 0,
        vsatStage: undefined,
        verificationPending: false,
      };
      console.log("[STORE] resetSession done", {
        transcriptLengthAfter: newState.transcript.length,
        interimTextAfter: newState.interimText,
      });
      return newState;
    }),
  reset: () => set({ ...initialState, fillerWords: { ...baseFiller } }),
  setVsatStage: (stage) => {
    console.log("VSAT_STAGE", stage);
    set({ vsatStage: stage });
  },
  setVerificationPending: (pending) => set({ verificationPending: pending }),
}));
