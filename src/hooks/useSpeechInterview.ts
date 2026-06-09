"use client";

import { useCallback, useEffect, useRef } from "react";
import { useInterviewStore } from "@/store/interview-store";
import { evaluateAnswer, evaluateTurnRubric } from "@/services/evaluation-engine";
import { generateInterviewerReply } from "@/services/llm-service";
import { createSpeechRecognizer, isSpeechRecognitionSupported } from "@/services/stt-service";
import { speakText, stopSpeaking } from "@/services/tts-service";
import { detectFillerWords } from "@/utils/filler-words";
import { computeConfidenceScore, estimateWordsPerMinute } from "@/utils/confidence";
import { getRoundStage } from "@/services/prompt-engine";

export function useSpeechInterview() {
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const pendingAnswerRef = useRef("");
  const responseStartRef = useRef(Date.now());
  const processingRef = useRef(false);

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
  } = store;

  const processCandidateResponse = useCallback(
    async (text: string) => {
      if (processingRef.current || !text.trim()) return;
      processingRef.current = true;
      setProcessing(true);

      const latencyMs = Date.now() - responseStartRef.current;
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
      setScore(
        evaluateAnswer({
          text,
          confidence: newConfidence,
          fillerCount,
          type: interviewType,
          difficulty,
        })
      );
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
      try {
        const aiReply = await generateInterviewerReply({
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
        pushTranscript({ role: "interviewer", text: aiReply });
        incrementQuestion();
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

    markResponseStart();
    pendingAnswerRef.current = "";
    setInterimText("");
    setRecording(true);

    const opening = await generateInterviewerReply({
      type: interviewType,
      message: "",
      history: [],
      difficulty,
      provider: modelProvider,
      strictMode,
      resumeText: interviewType === "resume" ? resumeText : undefined,
      isOpening: true,
    });
    pushTranscript({ role: "interviewer", text: opening });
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
    processCandidateResponse,
    pushTranscript,
    resumeText,
    setAiSpeaking,
    setInterimText,
    setRecording,
    strictMode,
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
