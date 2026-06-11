"use client";

import { useCallback, useEffect, useRef } from "react";
import { useInterviewStore } from "@/store/interview-store";
import { useInterviewHistoryStore } from "@/store/interview-history-store";
import { evaluateAnswer, evaluateTurnRubric } from "@/services/evaluation-engine";
import { generateInterviewerReply } from "@/services/llm-service";
import { createSpeechRecognizer, isSpeechRecognitionSupported } from "@/services/stt-service";
import { speakText, stopSpeaking } from "@/services/tts-service";
import { detectFillerWords } from "@/utils/filler-words";
import { computeConfidenceScore, estimateWordsPerMinute } from "@/utils/confidence";
import { getRoundStage } from "@/services/prompt-engine";
import { InterviewTurnAnalysis, VerificationResult, VSATInterviewStage } from "@/types/interview";
import {
  beginFirstQuestion,
  getCurrentQuestion,
  initializeVsatInterview,
  isInterviewComplete,
  moveToFollowUp,
  moveToNextQuestion,
  moveToQuestionEvaluation,
  moveToVisionEvaluation,
  moveToWaitingForImage,
  needsVisionVerification,
  VSATInterviewState,
} from "@/lib/vsat-interview-flow";
import { getFollowUpPrompt, getVisionTriggerPhrase, getVSATQuestion } from "@/lib/vsat-questions";

export function useSpeechInterview() {
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const pendingAnswerRef = useRef("");
  const responseStartRef = useRef(Date.now());
  const processingRef = useRef(false);
  const acceptingCandidateSpeechRef = useRef(false);
  const lastSubmittedSpeechRef = useRef({ text: "", timestamp: 0 });
  const sessionIdRef = useRef<string | null>(null);
  const vsatStateRef = useRef(initializeVsatInterview());
  const interviewEndedRef = useRef(false);
  const vsatPrimaryAnswerRef = useRef("");
  const vsatFollowupAnswerRef = useRef("");
  const vsatLastScoreRef = useRef<ReturnType<typeof evaluateAnswer> | null>(null);
  const vsatLastConfidenceRef = useRef(72);
  const vsatLastFillerCountRef = useRef(0);
  const vsatLastVerificationRef = useRef<VerificationResult | undefined>(undefined);

  const store = useInterviewStore();
  const {
    interviewType,
    difficulty,
    modelProvider,
    strictMode,
    transcript,
    isRecording,
    elapsedSeconds,
    pauseCount,
    resumeText,
    setRecording,
    pushTranscript,
    addFillerWord,
    setAiSpeaking,
    setProcessing,
    setScore,
    setLastTurnRubric,
    setRoundStage,
    setConfidence,
    setInterimText,
    incrementQuestion,
    markResponseStart,
    setCurrentQuestionNumber,
    moveToNextQuestion: storeMoveToNextQuestion,
    showCameraPanel,
    hideCameraPanel,
    setVsatStage,
    setVerificationPending,
  } = store;

  const { startSession, updateSession, endSession } = useInterviewHistoryStore.getState();

  const syncVsatStore = useCallback(
    (state: VSATInterviewState) => {
      setVsatStage(state.stage);
      setVerificationPending(state.verificationPending);
      setCurrentQuestionNumber(state.currentQuestion ?? undefined);
      if (!state.verificationPending) {
        hideCameraPanel();
      }
    },
    [hideCameraPanel, setCurrentQuestionNumber, setVerificationPending, setVsatStage]
  );

  const setVsatState = useCallback(
    (state: VSATInterviewState) => {
      vsatStateRef.current = state;
      syncVsatStore(state);
    },
    [syncVsatStore]
  );

  const endActiveSession = useCallback(() => {
    if (sessionIdRef.current) {
      endSession(sessionIdRef.current);
      sessionIdRef.current = null;
    }
  }, [endSession]);

  const resetSpeechCapture = useCallback(() => {
    pendingAnswerRef.current = "";
    setInterimText("");
  }, [setInterimText]);

  const pauseSpeechCapture = useCallback(() => {
    acceptingCandidateSpeechRef.current = false;
    resetSpeechCapture();
  }, [resetSpeechCapture]);

  const resumeSpeechCapture = useCallback(() => {
    resetSpeechCapture();
    acceptingCandidateSpeechRef.current = true;
    markResponseStart();
  }, [markResponseStart, resetSpeechCapture]);

  const speakInterviewer = useCallback(
    async (text: string) => {
      pauseSpeechCapture();
      setAiSpeaking(true);
      await speakText(text);
      setAiSpeaking(false);
      resumeSpeechCapture();
    },
    [pauseSpeechCapture, resumeSpeechCapture, setAiSpeaking]
  );

  const completeCurrentVsatQuestion = useCallback(
    async (replyOverride?: string) => {
      const questionState = vsatStateRef.current;
      console.log("MAIN ANSWER:", vsatPrimaryAnswerRef.current);
      console.log("FOLLOWUP ANSWER:", vsatFollowupAnswerRef.current);
      const evaluatedState = moveToQuestionEvaluation(questionState, difficulty);
      setVsatState(evaluatedState);

      const questionData = getCurrentQuestion(evaluatedState, difficulty);
      const nextState = moveToNextQuestion(evaluatedState, difficulty);
      setVsatState(nextState);
      storeMoveToNextQuestion();
      incrementQuestion();

      const nextQuestion = nextState.currentQuestion
        ? getVSATQuestion(nextState.currentQuestion, difficulty)
        : null;
      const aiReply =
        replyOverride ??
        (isInterviewComplete(nextState)
          ? "Thank you for completing the interview. Excellent work!"
          : nextQuestion?.questionPrompt ?? "Next question...");

      const scoredAnswer = [vsatPrimaryAnswerRef.current, vsatFollowupAnswerRef.current]
        .filter(Boolean)
        .join(" ");
      const score =
        vsatLastScoreRef.current ??
        evaluateAnswer({
          text: scoredAnswer,
          confidence: vsatLastConfidenceRef.current,
          fillerCount: vsatLastFillerCountRef.current,
          type: "vsat",
          difficulty,
        });
      const stage = getRoundStage(Math.max(1, evaluatedState.questionsCompleted + 1));

      if (questionData && sessionIdRef.current) {
        const turnAnalysis: InterviewTurnAnalysis = {
          id: crypto.randomUUID(),
          question: questionData.questionText,
          candidateAnswer: vsatPrimaryAnswerRef.current,
          followupAnswer: vsatFollowupAnswerRef.current,
          aiFollowUp: questionData.followUpText,
          stage,
          fillerCount: vsatLastFillerCountRef.current,
          confidence: vsatLastConfidenceRef.current,
          score,
          verification: vsatLastVerificationRef.current,
          createdAt: Date.now(),
        };
        updateSession({
          id: sessionIdRef.current,
          currentTime: Date.now(),
          confidence: vsatLastConfidenceRef.current,
          score,
          turn: turnAnalysis,
          verification: vsatLastVerificationRef.current,
          transcriptPreview: scoredAnswer,
        });
      }

      vsatPrimaryAnswerRef.current = "";
      vsatFollowupAnswerRef.current = "";
      vsatLastScoreRef.current = null;
      vsatLastFillerCountRef.current = 0;
      vsatLastVerificationRef.current = undefined;

      if (interviewEndedRef.current) return;

      pushTranscript({ role: "interviewer", text: aiReply });
      if (isInterviewComplete(nextState)) {
        endActiveSession();
        setRecording(false);
      }

      await speakInterviewer(aiReply);
    },
    [
      difficulty,
      endActiveSession,
      incrementQuestion,
      pushTranscript,
      setRecording,
      setVsatState,
      speakInterviewer,
      storeMoveToNextQuestion,
      updateSession,
    ]
  );

  const processCandidateResponse = useCallback(
    async (text: string) => {
      if (processingRef.current || !text.trim() || interviewEndedRef.current) return;

      if (interviewType === "vsat") {
        const stage = vsatStateRef.current.stage;
        if (
          stage === VSATInterviewStage.WAITING_FOR_IMAGE ||
          stage === VSATInterviewStage.VISION_EVALUATION ||
          stage === VSATInterviewStage.QUESTION_EVALUATION ||
          stage === VSATInterviewStage.NEXT_QUESTION ||
          stage === VSATInterviewStage.INTERVIEW_COMPLETE
        ) {
          console.warn("[VSAT] Ignoring candidate speech while evaluation or completion is active.", {
            currentState: stage,
            questionIndex: vsatStateRef.current.currentQuestion ?? 0,
            nextState: stage,
          });
          return;
        }
      }

      pauseSpeechCapture();
      processingRef.current = true;
      setProcessing(true);

      try {
        const candidateUtterance = text.trim();
        const latencyMs = Date.now() - responseStartRef.current;
        const currentQuestion =
          [...useInterviewStore.getState().transcript]
            .reverse()
            .find((entry) => entry.role === "interviewer")?.text ?? "Opening question";
        pushTranscript({ role: "candidate", text: candidateUtterance });

        const fillers = detectFillerWords(candidateUtterance);
        let fillerCount = 0;
        Object.entries(fillers).forEach(([word, count]) => {
          fillerCount += count;
          for (let i = 0; i < count; i += 1) addFillerWord(word);
        });

        const wordCount = candidateUtterance.split(/\s+/).filter(Boolean).length;
        const wpm = estimateWordsPerMinute(wordCount, Math.max(elapsedSeconds, 1));
        const newConfidence = computeConfidenceScore({
          wordCount,
          responseLatencyMs: latencyMs,
          pauseCount,
          fillerCount,
          wordsPerMinute: wpm,
        });
        setConfidence(newConfidence);
        const score = evaluateAnswer({
          text: candidateUtterance,
          confidence: newConfidence,
          fillerCount,
          type: interviewType,
          difficulty,
        });
        setScore(score);
        const nextTurn = Math.max(
          1,
          useInterviewStore.getState().transcript.filter((t) => t.role === "candidate").length
        );
        const stage = getRoundStage(nextTurn);
        setRoundStage(stage);
        const turnRubric = evaluateTurnRubric({
          text: candidateUtterance,
          type: interviewType,
          stage,
          fillerCount,
        });
        setLastTurnRubric(turnRubric);

        if (interviewType === "vsat") {
          vsatLastScoreRef.current = score;
          vsatLastConfidenceRef.current = newConfidence;
          vsatLastFillerCountRef.current += fillerCount;

          const vsatState = vsatStateRef.current;
          const currentQuestionNumber = vsatState.currentQuestion;
          if (!currentQuestionNumber) return;

          if (vsatState.stage === VSATInterviewStage.QUESTION) {
            vsatPrimaryAnswerRef.current = candidateUtterance;
            console.log("MAIN ANSWER:", vsatPrimaryAnswerRef.current);
            resetSpeechCapture();

            if (needsVisionVerification(vsatState)) {
              const followUp = getFollowUpPrompt(currentQuestionNumber, difficulty);
              setVsatState(moveToFollowUp(vsatState, difficulty));
              pushTranscript({ role: "interviewer", text: followUp });
              await speakInterviewer(followUp);
              return;
            }

            await completeCurrentVsatQuestion();
            return;
          }

          if (vsatState.stage === VSATInterviewStage.FOLLOWUP) {
            vsatFollowupAnswerRef.current = candidateUtterance;
            console.log("FOLLOWUP ANSWER:", vsatFollowupAnswerRef.current);
            resetSpeechCapture();
            const triggerPhrase = getVisionTriggerPhrase(currentQuestionNumber);
            const waitingState = moveToWaitingForImage(vsatState, difficulty);
            setVsatState(waitingState);
            pushTranscript({ role: "interviewer", text: triggerPhrase });
            await speakInterviewer(triggerPhrase);
            if (!interviewEndedRef.current && vsatStateRef.current.stage === VSATInterviewStage.WAITING_FOR_IMAGE) {
              showCameraPanel("handwritten");
            }
            return;
          }

          console.error("[VSAT] Unexpected state while processing response.", {
            currentState: vsatState.stage,
            questionIndex: vsatState.currentQuestion ?? 0,
            nextState: vsatState.stage,
          });
          return;
        }

        const aiReply = await generateInterviewerReply({
          type: interviewType,
          message: candidateUtterance,
          history: transcript.map((t) => `${t.role}: ${t.text}`),
          difficulty,
          provider: modelProvider,
          strictMode,
          resumeText: interviewType === "resume" ? resumeText : undefined,
          feedbackContext: {
            score: turnRubric.score,
            strengths: turnRubric.strengths,
            gaps: turnRubric.gaps,
            probe: turnRubric.probe,
          },
        });

        if (interviewEndedRef.current) return;

        pushTranscript({ role: "interviewer", text: aiReply });
        incrementQuestion();

        const turnAnalysis: InterviewTurnAnalysis = {
          id: crypto.randomUUID(),
          question: currentQuestion,
          candidateAnswer: candidateUtterance,
          aiFollowUp: aiReply,
          stage,
          fillerCount,
          confidence: newConfidence,
          score,
          createdAt: Date.now(),
        };
        if (sessionIdRef.current) {
          updateSession({
            id: sessionIdRef.current,
            currentTime: Date.now(),
            confidence: newConfidence,
            score: turnAnalysis.score,
            turn: turnAnalysis,
            transcriptPreview: candidateUtterance,
          });
        }
        await speakInterviewer(aiReply);
      } finally {
        setAiSpeaking(false);
        setProcessing(false);
        processingRef.current = false;
        if (!interviewEndedRef.current && !acceptingCandidateSpeechRef.current) {
          resumeSpeechCapture();
        }
      }
    },
    [
      addFillerWord,
      completeCurrentVsatQuestion,
      difficulty,
      elapsedSeconds,
      incrementQuestion,
      interviewType,
      modelProvider,
      pauseCount,
      pushTranscript,
      resumeText,
      setAiSpeaking,
      setConfidence,
      setLastTurnRubric,
      setProcessing,
      setRoundStage,
      setScore,
      setVsatState,
      showCameraPanel,
      pauseSpeechCapture,
      resetSpeechCapture,
      resumeSpeechCapture,
      speakInterviewer,
      strictMode,
      transcript,
      updateSession,
    ]
  );

  const finishSpeaking = useCallback(() => {
    if (processingRef.current || !acceptingCandidateSpeechRef.current) return;

    const text =
      useInterviewStore.getState().interimText.trim() || pendingAnswerRef.current.trim();
    if (!text) return;

    const now = Date.now();
    if (lastSubmittedSpeechRef.current.text === text && now - lastSubmittedSpeechRef.current.timestamp < 1500) {
      resetSpeechCapture();
      return;
    }

    lastSubmittedSpeechRef.current = { text, timestamp: now };
    pauseSpeechCapture();
    void processCandidateResponse(text);
  }, [pauseSpeechCapture, processCandidateResponse, resetSpeechCapture]);

  const start = useCallback(async () => {
    if (!isSpeechRecognitionSupported()) {
      pushTranscript({
        role: "system",
        text: "Speech recognition unavailable. Use Chrome or Edge for voice interviews.",
      });
      return;
    }

    interviewEndedRef.current = false;
    acceptingCandidateSpeechRef.current = false;
    useInterviewStore.getState().resetSession();
    markResponseStart();
    resetSpeechCapture();
    vsatPrimaryAnswerRef.current = "";
    vsatFollowupAnswerRef.current = "";
    vsatLastScoreRef.current = null;
    vsatLastVerificationRef.current = undefined;
    vsatLastFillerCountRef.current = 0;
    setRecording(true);
    sessionIdRef.current = startSession({
      type: interviewType,
      difficulty,
      provider: modelProvider,
      strictMode,
      resumeText: interviewType === "resume" ? resumeText : undefined,
    });

    let opening: string;

    if (interviewType === "vsat") {
      const initialState = initializeVsatInterview();
      setVsatState(initialState);
      const questionState = beginFirstQuestion(initialState, difficulty);
      setVsatState(questionState);

      const question = getVSATQuestion(1, difficulty);
      opening = question?.questionPrompt ?? "Introduce yourself and discuss how your academic interests have evolved.";
    } else {
      opening = await generateInterviewerReply({
        type: interviewType,
        message: "",
        history: [],
        difficulty,
        provider: modelProvider,
        strictMode,
        resumeText: interviewType === "resume" ? resumeText : undefined,
        isOpening: true,
      });
    }

    if (interviewEndedRef.current) return;

    pushTranscript({ role: "interviewer", text: opening });
    if (sessionIdRef.current) {
      updateSession({
        id: sessionIdRef.current,
        currentTime: Date.now(),
        title: `${opening.slice(0, 44)}${opening.length > 44 ? "..." : ""}`,
        transcriptPreview: opening,
      });
    }
    await speakInterviewer(opening);

    if (interviewEndedRef.current) return;

    const recognition = createSpeechRecognizer({
      onInterim: (text) => {
        if (!acceptingCandidateSpeechRef.current || processingRef.current) return;
        const combined = pendingAnswerRef.current
          ? `${pendingAnswerRef.current} ${text}`.trim()
          : text;
        setInterimText(combined);
      },
      onFinal: (text) => {
        if (!acceptingCandidateSpeechRef.current || processingRef.current) return;
        pendingAnswerRef.current = pendingAnswerRef.current
          ? `${pendingAnswerRef.current} ${text}`.trim()
          : text;
        setInterimText(pendingAnswerRef.current);
      },
      onEnd: () => {
        if (useInterviewStore.getState().isRecording && !interviewEndedRef.current) {
          recognitionRef.current?.start();
        }
      },
    });

    if (!recognition) return;
    recognitionRef.current = recognition;
    recognition.start();
  }, [
    difficulty,
    interviewType,
    markResponseStart,
    modelProvider,
    pushTranscript,
    resumeText,
    setInterimText,
    setRecording,
    setVsatState,
    resetSpeechCapture,
    speakInterviewer,
    startSession,
    strictMode,
    updateSession,
  ]);

  const stop = useCallback(() => {
    interviewEndedRef.current = true;
    acceptingCandidateSpeechRef.current = false;
    setRecording(false);
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    stopSpeaking();
    resetSpeechCapture();
    vsatPrimaryAnswerRef.current = "";
    vsatFollowupAnswerRef.current = "";
    vsatLastScoreRef.current = null;
    vsatLastVerificationRef.current = undefined;
    vsatStateRef.current = {
      ...vsatStateRef.current,
      stage: VSATInterviewStage.INTERVIEW_COMPLETE,
      verificationPending: false,
      currentQuestion: null,
      questionsCompleted: Math.min(vsatStateRef.current.questionsCompleted, 8),
    };
    setAiSpeaking(false);
    setProcessing(false);
    processingRef.current = false;
    hideCameraPanel();
    setVsatStage(VSATInterviewStage.INTERVIEW_COMPLETE);
    setVerificationPending(false);
    setCurrentQuestionNumber(undefined);
    endActiveSession();
  }, [
    endActiveSession,
    hideCameraPanel,
    setAiSpeaking,
    setCurrentQuestionNumber,
    setProcessing,
    setRecording,
    setVerificationPending,
    setVsatStage,
    resetSpeechCapture,
  ]);

  const completeVisionVerification = useCallback(
    async (verification: VerificationResult) => {
      if (interviewEndedRef.current || processingRef.current || interviewType !== "vsat") return;
      const state = vsatStateRef.current;
      if (
        state.stage !== VSATInterviewStage.WAITING_FOR_IMAGE &&
        state.stage !== VSATInterviewStage.VISION_EVALUATION
      ) {
        return;
      }

      processingRef.current = true;
      setProcessing(true);
      try {
        const visionState =
          state.stage === VSATInterviewStage.VISION_EVALUATION
            ? state
            : moveToVisionEvaluation(state, difficulty);
        setVsatState(visionState);
        hideCameraPanel();
        vsatLastVerificationRef.current = verification;
        setScore({
          technicalAccuracy: verification.answerScore,
          reasoning: verification.imageScore ?? verification.reasoningScore,
          completeness: verification.totalScore,
          communication: vsatLastScoreRef.current?.communication ?? 3,
          confidence: vsatLastScoreRef.current?.confidence ?? 3,
          fillerUsage: vsatLastScoreRef.current?.fillerUsage ?? 3,
          overall: verification.totalScore,
        });
        await completeCurrentVsatQuestion();
      } finally {
        setProcessing(false);
        processingRef.current = false;
      }
    },
    [
      completeCurrentVsatQuestion,
      difficulty,
      hideCameraPanel,
      interviewType,
      setProcessing,
      setScore,
      setVsatState,
    ]
  );

  const startVisionEvaluation = useCallback(() => {
    if (interviewEndedRef.current || interviewType !== "vsat") return;
    const state = vsatStateRef.current;
    if (state.stage !== VSATInterviewStage.WAITING_FOR_IMAGE) return;

    setVsatState(moveToVisionEvaluation(state, difficulty));
  }, [difficulty, interviewType, setVsatState]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space" && e.shiftKey) {
        e.preventDefault();
        if (isRecording) stop();
        else start();
      }
      if (e.code === "Enter" && isRecording) {
        e.preventDefault();
        finishSpeaking();
      }
      if (e.code === "Escape" && isRecording) stop();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finishSpeaking, isRecording, start, stop]);

  useEffect(() => {
    return () => {
      interviewEndedRef.current = true;
      recognitionRef.current?.stop();
      stopSpeaking();
      hideCameraPanel();
    };
  }, [hideCameraPanel]);

  return {
    start,
    stop,
    finishSpeaking,
    startVisionEvaluation,
    completeVisionVerification,
    isRecording,
    isSupported: isSpeechRecognitionSupported(),
  };
}
