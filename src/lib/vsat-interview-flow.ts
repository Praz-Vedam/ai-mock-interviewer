import { DifficultyLevel, VSATInterviewStage } from "@/types/interview";
import {
  getFollowUpPrompt,
  getVisionTriggerPhrase,
  getVSATQuestion,
  requiresVisionVerification,
} from "@/lib/vsat-questions";

export type VSATQuestionNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface VSATInterviewState {
  currentQuestion: VSATQuestionNumber | null;
  stage: VSATInterviewStage;
  questionsCompleted: number;
  totalQuestionsInInterview: 8;
  verificationPending: boolean;
}

export interface VSATQuestionData {
  questionNumber: VSATQuestionNumber;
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

  const requiresVision = requiresVisionVerification(state.currentQuestion);
  return {
    questionNumber: state.currentQuestion,
    questionText: question.questionPrompt,
    followUpText: requiresVision ? getFollowUpPrompt(state.currentQuestion, difficulty) : "",
    requiresVision,
    visionTriggerPhrase: requiresVision ? getVisionTriggerPhrase(state.currentQuestion) : "",
  };
}

export function logVSATTransition(
  fromState: VSATInterviewState,
  toState: VSATInterviewState,
  difficulty: DifficultyLevel,
  note?: string
) {
  const question = toState.currentQuestion
    ? getVSATQuestion(toState.currentQuestion, difficulty)
    : null;

  console.log("[VSAT_STATE]", {
    currentState: fromState.stage,
    questionIndex: fromState.currentQuestion ?? 0,
    questionType: question?.category ?? "none",
    currentQuestion: question?.questionPrompt ?? "none",
    nextState: toState.stage,
    questionsCompleted: toState.questionsCompleted,
    note,
  });
}

export function transitionVsatState(
  state: VSATInterviewState,
  nextStage: VSATInterviewStage,
  difficulty: DifficultyLevel,
  updates: Partial<Omit<VSATInterviewState, "totalQuestionsInInterview">> = {},
  note?: string
): VSATInterviewState {
  const nextState: VSATInterviewState = {
    ...state,
    ...updates,
    stage: nextStage,
    totalQuestionsInInterview: 8,
  };
  console.log("VSAT_STAGE", nextState.stage);
  logVSATTransition(state, nextState, difficulty, note);
  return nextState;
}

export function beginFirstQuestion(
  state: VSATInterviewState,
  difficulty: DifficultyLevel
): VSATInterviewState {
  return transitionVsatState(
    state,
    VSATInterviewStage.QUESTION,
    difficulty,
    { currentQuestion: 1, questionsCompleted: 0, verificationPending: false },
    "INTRO -> QUESTION"
  );
}

export function moveToFollowUp(
  state: VSATInterviewState,
  difficulty: DifficultyLevel
): VSATInterviewState {
  return transitionVsatState(
    state,
    VSATInterviewStage.FOLLOWUP,
    difficulty,
    { verificationPending: false },
    "QUESTION -> FOLLOWUP"
  );
}

export function moveToWaitingForImage(
  state: VSATInterviewState,
  difficulty: DifficultyLevel
): VSATInterviewState {
  return transitionVsatState(
    state,
    VSATInterviewStage.WAITING_FOR_IMAGE,
    difficulty,
    { verificationPending: true },
    "FOLLOWUP -> WAITING_FOR_IMAGE"
  );
}

export function moveToVisionEvaluation(
  state: VSATInterviewState,
  difficulty: DifficultyLevel
): VSATInterviewState {
  return transitionVsatState(
    state,
    VSATInterviewStage.VISION_EVALUATION,
    difficulty,
    { verificationPending: true },
    "WAITING_FOR_IMAGE -> VISION_EVALUATION"
  );
}

export function moveToQuestionEvaluation(
  state: VSATInterviewState,
  difficulty: DifficultyLevel
): VSATInterviewState {
  return transitionVsatState(
    state,
    VSATInterviewStage.QUESTION_EVALUATION,
    difficulty,
    { verificationPending: false },
    "QUESTION/FOLLOWUP/VISION_EVALUATION -> QUESTION_EVALUATION"
  );
}

export function moveToNextQuestion(
  state: VSATInterviewState,
  difficulty: DifficultyLevel
): VSATInterviewState {
  const completed = Math.min(8, state.questionsCompleted + 1);
  if (completed >= 8) {
    return transitionVsatState(
      state,
      VSATInterviewStage.INTERVIEW_COMPLETE,
      difficulty,
      { currentQuestion: null, questionsCompleted: 8, verificationPending: false },
      "FINAL QUESTION_EVALUATION -> INTERVIEW_COMPLETE"
    );
  }

  const nextQuestion = (completed + 1) as VSATQuestionNumber;
  const nextState = transitionVsatState(
    state,
    VSATInterviewStage.NEXT_QUESTION,
    difficulty,
    { currentQuestion: nextQuestion, questionsCompleted: completed, verificationPending: false },
    "QUESTION_EVALUATION -> NEXT_QUESTION"
  );

  return transitionVsatState(
    nextState,
    VSATInterviewStage.QUESTION,
    difficulty,
    { currentQuestion: nextQuestion, verificationPending: false },
    "NEXT_QUESTION -> QUESTION"
  );
}

export function isInterviewComplete(state: VSATInterviewState): boolean {
  return state.questionsCompleted >= 8 || state.stage === VSATInterviewStage.INTERVIEW_COMPLETE;
}

export function getCurrentProgress(state: VSATInterviewState): { current: number; total: number } {
  return { current: Math.min(state.questionsCompleted, 8), total: 8 };
}

export function needsVisionVerification(state: VSATInterviewState): boolean {
  if (!state.currentQuestion) return false;
  return requiresVisionVerification(state.currentQuestion);
}
