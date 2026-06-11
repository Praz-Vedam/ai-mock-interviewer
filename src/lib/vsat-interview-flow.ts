import { DifficultyLevel, VSATInterviewStage } from "@/types/interview";
import { getVSATQuestion, getFollowUpPrompt, getVisionTriggerPhrase, requiresVisionVerification } from "@/lib/vsat-questions";

export interface VSATInterviewState {
  currentQuestion: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | null;
  stage: VSATInterviewStage;
  questionsCompleted: number;
  totalQuestionsInInterview: 8;
  verificationPending: boolean;
}

export interface VSATQuestionData {
  questionNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  questionText: string;
  followUpText: string;
  requiresVision: boolean;
  visionTriggerPhrase: string;
}

export function initializeVsatInterview(): VSATInterviewState {
  return {
    currentQuestion: 1,
    stage: VSATInterviewStage.INTRO,
    questionsCompleted: 0,
    totalQuestionsInInterview: 8,
    verificationPending: false,
  };
}

export function getCurrentQuestion(
  state: VSATInterviewState,
  difficulty: DifficultyLevel
): VSATQuestionData | null {
  if (!state.currentQuestion) return null;

  const question = getVSATQuestion(state.currentQuestion, difficulty);
  if (!question) return null;

  const followUp = getFollowUpPrompt(state.currentQuestion, difficulty);
  const requiresVision = requiresVisionVerification(state.currentQuestion);
  const triggerPhrase = requiresVision ? getVisionTriggerPhrase(state.currentQuestion) : "";

  return {
    questionNumber: state.currentQuestion,
    questionText: question.questionPrompt,
    followUpText: followUp,
    requiresVision,
    visionTriggerPhrase: triggerPhrase,
  };
}

export function moveToQuestion(state: VSATInterviewState): VSATInterviewState {
  return {
    ...state,
    stage: VSATInterviewStage.QUESTION,
    verificationPending: false,
  };
}

export function moveToFollowUp(state: VSATInterviewState): VSATInterviewState {
  return {
    ...state,
    stage: VSATInterviewStage.FOLLOWUP,
  };
}

export function moveToVerification(state: VSATInterviewState): VSATInterviewState {
  return {
    ...state,
    stage: VSATInterviewStage.WAITING_FOR_VERIFICATION,
    verificationPending: true,
  };
}

export function moveToVerifying(state: VSATInterviewState): VSATInterviewState {
  return {
    ...state,
    stage: VSATInterviewStage.VERIFYING_IMAGE,
  };
}

export function moveToEvaluated(state: VSATInterviewState): VSATInterviewState {
  return {
    ...state,
    stage: VSATInterviewStage.EVALUATED,
    verificationPending: false,
  };
}

export function moveToNextQuestion(state: VSATInterviewState): VSATInterviewState {
  const nextQuestionNum = state.questionsCompleted + 1;

  if (nextQuestionNum > 8) {
    return {
      ...state,
      stage: VSATInterviewStage.REPORT,
      currentQuestion: null,
      questionsCompleted: 8,
    };
  }

  return {
    ...state,
    stage: VSATInterviewStage.QUESTION,
    currentQuestion: nextQuestionNum as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8,
    questionsCompleted: nextQuestionNum,
    verificationPending: false,
  };
}

export function isInterviewComplete(state: VSATInterviewState): boolean {
  return state.questionsCompleted >= 8 || state.stage === VSATInterviewStage.REPORT;
}

export function getCurrentProgress(state: VSATInterviewState): { current: number; total: number } {
  const current = Math.min(state.questionsCompleted + 1, 8);
  return { current, total: 8 };
}

export function shouldBlockProgression(state: VSATInterviewState): boolean {
  return state.verificationPending && state.stage === VSATInterviewStage.WAITING_FOR_VERIFICATION;
}

export function needsVisionVerification(state: VSATInterviewState): boolean {
  if (!state.currentQuestion) return false;
  return requiresVisionVerification(state.currentQuestion);
}

