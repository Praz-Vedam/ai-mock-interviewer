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
import { InterviewTurnAnalysis } from "@/types/interview";
import {
  initializeVsatInterview,
  getCurrentQuestion,
  moveToFollowUp,
  moveToVerification,
  moveToVerifying,
  moveToEvaluated,
  moveToNextQuestion,
  isInterviewComplete,
  needsVisionVerification,
} from "@/lib/vsat-interview-flow";
import { getVSATQuestion, getFollowUpPrompt, getVisionTriggerPhrase } from "@/lib/vsat-questions";
import { VSATInterviewStage } from "@/types/interview";

export function useSpeechInterview() {
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const pendingAnswerRef = useRef("");
  const responseStartRef = useRef(Date.now());
  const processingRef = useRef(false);
  const sessionIdRef = useRef<string | null>(null);
  const vsatStateRef = useRef(initializeVsatInterview());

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
    setVsatStage,
    setVerificationPending,
    questionsCompleted,
  } = store;

  const { startSession, updateSession, endSession } = useInterviewHistoryStore.getState();

  const processCandidateResponse = useCallback(
    async (text: string) => {
      if (processingRef.current || !text.trim()) return;
      processingRef.current = true;
      setProcessing(true);

      try {
        const latencyMs = Date.now() - responseStartRef.current;
        const currentQuestion =
          [...transcript].reverse().find((entry) => entry.role === "interviewer")?.text ??
          "Opening question";
        pushTranscript({ role: "candidate", text });

        const fillers = detectFillerWords(text);
        let fillerCount = 0;
        Object.entries(fillers).forEach(([word, count]) => {
          fillerCount += count;
          for (let i = 0; i < count; i += 1) addFillerWord(word);
        });

        const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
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
          text,
          confidence: newConfidence,
          fillerCount,
          type: interviewType,
          difficulty,
        });
        setScore(score);
        const nextTurn = Math.max(
          1,
          transcript.filter((t) => t.role === "candidate").length + 1
        );
        const stage = getRoundStage(nextTurn);
        setRoundStage(stage);
        const turnRubric = evaluateTurnRubric({
          text,
          type: interviewType,
          stage,
          fillerCount,
        });
        setLastTurnRubric(turnRubric);

        setAiSpeaking(true);

        let aiReply: string;

        if (interviewType === "vsat") {
          const vsatState = vsatStateRef.current;

          if (vsatState.stage === VSATInterviewStage.INTRO) {
            const firstQuestion = getVSATQuestion(1, difficulty);
            if (firstQuestion) {
              aiReply = firstQuestion.questionPrompt;
              vsatStateRef.current = {
                ...vsatState,
                stage: VSATInterviewStage.QUESTION,
                currentQuestion: 1,
              };
              setVsatStage("question");
              setCurrentQuestionNumber(1);
            } else {
              aiReply = "Tell me about yourself.";
            }
          } else if (vsatState.stage === VSATInterviewStage.QUESTION) {
            const followUp = getFollowUpPrompt(vsatState.currentQuestion || 1, difficulty);
            aiReply = followUp;
            vsatStateRef.current = moveToFollowUp(vsatState);
            setVsatStage("followup");
          } else if (vsatState.stage === VSATInterviewStage.FOLLOWUP) {
            const currentQuestionNum = vsatState.currentQuestion;
            const needsVision = needsVisionVerification(vsatState);

            if (needsVision) {
              const triggerPhrase = getVisionTriggerPhrase(currentQuestionNum || 1);
              aiReply = triggerPhrase;
              vsatStateRef.current = moveToVerification(vsatState);
              setVsatStage("waiting_for_verification");
              setVerificationPending(true);

              setTimeout(() => {
                showCameraPanel("handwritten");
              }, 500);
            } else {
              vsatStateRef.current = moveToEvaluated(vsatState);
              setVsatStage("evaluated");
              setVerificationPending(false);

              const nextState = moveToNextQuestion(vsatStateRef.current);
              vsatStateRef.current = nextState;

              if (isInterviewComplete(nextState)) {
                aiReply = "Thank you for completing the interview. Excellent work!";
                setVsatStage("report");
              } else {
                const nextQuestion = getVSATQuestion(nextState.currentQuestion || 1, difficulty);
                aiReply = nextQuestion?.questionPrompt || "Next question...";
                setVsatStage("question");
                setCurrentQuestionNumber(nextState.currentQuestion || 1);
              }
            }
          } else if (vsatState.stage === VSATInterviewStage.WAITING_FOR_VERIFICATION || vsatState.stage === VSATInterviewStage.VERIFYING_IMAGE) {
            // Candidate spoke while verification panel was open - ignore and wait for verification to complete
            console.warn("[VSAT] Candidate spoke during verification. Ignoring speech input until verification completes.");
            return;
          } else if (vsatState.stage === VSATInterviewStage.EVALUATED) {
            const nextState = moveToNextQuestion(vsatState);
            vsatStateRef.current = nextState;

            if (isInterviewComplete(nextState)) {
              aiReply = "Thank you for completing the interview. Excellent work!";
              setVsatStage("report");
            } else {
              const nextQuestion = getVSATQuestion(nextState.currentQuestion || 1, difficulty);
              aiReply = nextQuestion?.questionPrompt || "Next question...";
              setVsatStage("question");
              setCurrentQuestionNumber(nextState.currentQuestion || 1);
            }
          } else {
            console.error(`[VSAT] Unexpected stage: ${vsatState.stage}`);
            aiReply = "Interview ended.";
          }
        } else {
          // Non-VSAT interviews: use LLM for follow-ups (existing logic)
          aiReply = await generateInterviewerReply({
            type: interviewType,
            message: text,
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
        }

        pushTranscript({ role: "interviewer", text: aiReply });
        incrementQuestion();

        const turnAnalysis: InterviewTurnAnalysis = {
          id: crypto.randomUUID(),
          question: currentQuestion,
          candidateAnswer: text,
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
            transcriptPreview: text,
          });
        }
        await speakText(aiReply);
      } finally {
        setAiSpeaking(false);
        setProcessing(false);
        processingRef.current = false;
        markResponseStart();
      }
    },
    [
      addFillerWord,
      difficulty,
      modelProvider,
      elapsedSeconds,
      incrementQuestion,
      interviewType,
      markResponseStart,
      pauseCount,
      pushTranscript,
      resumeText,
      setAiSpeaking,
      setConfidence,
      setLastTurnRubric,
      setProcessing,
      setRoundStage,
      setScore,
      strictMode,
      transcript,
      updateSession,
      showCameraPanel,
      storeMoveToNextQuestion,
      setVsatStage,
      setVerificationPending,
      setCurrentQuestionNumber,
    ]
  );

  const finishSpeaking = useCallback(() => {
    if (processingRef.current) return;

    const text =
      useInterviewStore.getState().interimText.trim() || pendingAnswerRef.current.trim();
    if (!text) return;

    pendingAnswerRef.current = "";
    setInterimText("");
    void processCandidateResponse(text);
  }, [processCandidateResponse, setInterimText]);

  const start = useCallback(async () => {
    if (!isSpeechRecognitionSupported()) {
      pushTranscript({
        role: "system",
        text: "Speech recognition unavailable. Use Chrome or Edge for voice interviews.",
      });
      return;
    }

    useInterviewStore.getState().resetSession();
    markResponseStart();
    pendingAnswerRef.current = "";
    setInterimText("");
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
      vsatStateRef.current = initializeVsatInterview();
      setVsatStage("intro");
      setCurrentQuestionNumber(1);

      const question = getVSATQuestion(1, difficulty);
      if (question) {
        opening = question.questionPrompt;
      } else {
        opening = "Tell me about yourself.";
      }
    } else {
      // For other interview types, generate via LLM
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

    pushTranscript({ role: "interviewer", text: opening });
    if (sessionIdRef.current) {
      updateSession({
        id: sessionIdRef.current,
        currentTime: Date.now(),
        title: `${opening.slice(0, 44)}${opening.length > 44 ? "..." : ""}`,
        transcriptPreview: opening,
      });
    }
    setAiSpeaking(true);
    await speakText(opening);
    setAiSpeaking(false);
    markResponseStart();

    const recognition = createSpeechRecognizer({
      onInterim: (text) => {
        const combined = pendingAnswerRef.current
          ? `${pendingAnswerRef.current} ${text}`.trim()
          : text;
        setInterimText(combined);
      },
      onFinal: (text) => {
        pendingAnswerRef.current = pendingAnswerRef.current
          ? `${pendingAnswerRef.current} ${text}`.trim()
          : text;
        setInterimText(pendingAnswerRef.current);
      },
      onEnd: () => {
        if (useInterviewStore.getState().isRecording) {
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
    modelProvider,
    markResponseStart,
    pushTranscript,
    resumeText,
    setAiSpeaking,
    setInterimText,
    setRecording,
    strictMode,
    startSession,
    updateSession,
    setCurrentQuestionNumber,
    setVsatStage,
  ]);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    stopSpeaking();
    pendingAnswerRef.current = "";
    setInterimText("");
    setRecording(false);
    setAiSpeaking(false);
    setProcessing(false);
    processingRef.current = false;
    if (sessionIdRef.current) {
      endSession(sessionIdRef.current);
      sessionIdRef.current = null;
    }
  }, [setAiSpeaking, setInterimText, setProcessing, setRecording]);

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
      recognitionRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  return {
    start,
    stop,
    finishSpeaking,
    isRecording,
    isSupported: isSpeechRecognitionSupported(),
  };
}
