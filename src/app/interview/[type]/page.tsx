"use client";

import { useCallback, useEffect, useMemo } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { AIAvatar } from "@/components/ai-avatar";
import { TranscriptPanel } from "@/components/transcript-panel";
import { ConfidenceMeter } from "@/components/confidence-meter";
import { AudioWaveform } from "@/components/audio-waveform";
import { InterviewControls } from "@/components/interview-controls";
import { EvaluationCard } from "@/components/evaluation-card";
import { AnalyticsChart } from "@/components/analytics-chart";
import { InterviewProgress } from "@/components/interview-progress";
import { FillerWordChart } from "@/components/filler-word-chart";
import { CodeEditorPanel } from "@/components/code-editor-panel";
import { ResumeUploadPanel } from "@/components/resume-upload-panel";
import { DifficultySelector } from "@/components/difficulty-selector";
import { ModelProviderSelector } from "@/components/interview/model-provider-selector";
import { StrictModeToggle } from "@/components/interview/strict-mode-toggle";
import { TurnRubricCard } from "@/components/interview/turn-rubric-card";
import { Card } from "@/components/ui/card";
import { useInterviewStore } from "@/store/interview-store";
import { InterviewType, VerificationMode, VSATInterviewStage } from "@/types/interview";
import { useSpeechInterview } from "@/hooks/useSpeechInterview";
import { interviewTypeMeta } from "@/lib/mock-data";
import { formatDuration } from "@/lib/utils";
import { SebGate } from "@/components/seb/seb-gate";
import { EvidenceVerificationPanel } from "@/components/evidence-verification-panel";
import { CameraVerificationPanel } from "@/components/camera-verification-panel";
import { logVSATValidation } from "@/lib/vsat-validation";
import { runVSATFlowValidation } from "@/lib/vsat-flow-validation";
import { requiresVisionVerification } from "@/lib/vsat-questions";

const validTypes: InterviewType[] = ["hr", "dsa", "system-design", "resume", "vsat"];

export default function InterviewPage() {
  const params = useParams<{ type: string }>();
  const router = useRouter();
  const {
    start,
    stop,
    finishSpeaking,
    startVisionEvaluation,
    completeVisionVerification,
    isRecording,
    isSupported,
  } = useSpeechInterview();

  const {
    setInterviewType,
    tickTimer,
    elapsedSeconds,
    transcript,
    interimText,
    isAiSpeaking,
    isProcessing,
    confidence,
    score,
    questionIndex,
    totalQuestions,
    fillerWords,
    fillerTimeline,
    interviewType,
    strictMode,
    roundStage,
    lastTurnRubric,
    showCameraVerification,
    cameraVerificationMode,
    currentQuestionNumber,
    isFollowUpStage,
    vsatStage,
    questionsCompleted,
    difficulty,
  } = useInterviewStore();

  const type = params.type as InterviewType;
  const meta = interviewTypeMeta[type] ?? interviewTypeMeta.hr;
  const sessionStart = useMemo(
    () => transcript[0]?.timestamp ?? Date.now(),
    [transcript]
  );
  const latestCandidateAnswer = useMemo(
    () => [...transcript].reverse().find((entry) => entry.role === "candidate")?.text ?? "",
    [transcript]
  );
  const interviewerUtterances = useMemo(
    () => transcript.filter((entry) => entry.role === "interviewer"),
    [transcript]
  );
  const latestFollowUp = interviewerUtterances.at(-1)?.text ?? "";
  const latestQuestion = interviewerUtterances.at(-2)?.text ?? latestFollowUp;
  const vsatPanelQuestion =
    vsatStage === VSATInterviewStage.WAITING_FOR_IMAGE ||
    vsatStage === VSATInterviewStage.VISION_EVALUATION
      ? interviewerUtterances.at(-3)?.text ?? latestQuestion
      : latestQuestion;
  const vsatPanelFollowUp =
    vsatStage === VSATInterviewStage.WAITING_FOR_IMAGE ||
    vsatStage === VSATInterviewStage.VISION_EVALUATION
      ? interviewerUtterances.at(-2)?.text ?? latestFollowUp
      : latestFollowUp;
  const evidenceMode: VerificationMode = interviewType === "system-design" ? "whiteboard" : "handwritten";
  const showEvidencePanel = ["dsa", "system-design"].includes(interviewType);

  const shouldShowCameraForVsat = useCallback(() => {
    if (interviewType !== "vsat" || !currentQuestionNumber) return false;
    return (
      requiresVisionVerification(currentQuestionNumber) &&
      (vsatStage === VSATInterviewStage.WAITING_FOR_IMAGE ||
        vsatStage === VSATInterviewStage.VISION_EVALUATION)
    );
  }, [currentQuestionNumber, interviewType, vsatStage]);

  useEffect(() => {
    if (validTypes.includes(type)) {
      setInterviewType(type);
      // Validate VSAT structure on startup
      if (type === "vsat") {
        logVSATValidation(difficulty);
        runVSATFlowValidation(difficulty);
      }
    }
  }, [type, setInterviewType, difficulty]);

  useEffect(() => {
    if (shouldShowCameraForVsat() && !showCameraVerification) {
      const displayModal = setTimeout(() => {
        const store = useInterviewStore.getState();
        if (
          !store.showCameraVerification &&
          store.vsatStage !== VSATInterviewStage.INTERVIEW_COMPLETE
        ) {
          store.showCameraPanel("handwritten");
        }
      }, 300);
      return () => clearTimeout(displayModal);
    }
  }, [
    currentQuestionNumber,
    isFollowUpStage,
    isRecording,
    interviewType,
    shouldShowCameraForVsat,
    showCameraVerification,
    vsatStage,
  ]);
  const showVsatCameraPanel = shouldShowCameraForVsat();

  useEffect(() => {
    if (!isRecording) return;
    const timer = setInterval(() => tickTimer(), 1000);
    return () => clearInterval(timer);
  }, [isRecording, tickTimer]);

  return (
    <SebGate interviewType={validTypes.includes(type) ? type : "hr"}>
    <main className="min-h-screen">
      <div className="border-b border-white/5 bg-[#04050a]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/dashboard" className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
          <div className="flex items-center gap-2">
            <DifficultySelector disabled={isRecording} />
            <ModelProviderSelector disabled={isRecording} />
            <StrictModeToggle disabled={isRecording} />
            <span className={`rounded-full bg-gradient-to-r ${meta.color} px-3 py-1 text-xs font-medium`}>
              {meta.label}
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-6xl gap-4 px-6 py-8 lg:grid-cols-3">
        <section className="space-y-4 lg:col-span-2">
          <Card className="flex items-center justify-between">
            <div>
              <p className="text-zinc-400">Live Interview</p>
              <h1 className="text-2xl font-bold">{meta.label}</h1>
              <p className="mt-1 text-xs uppercase tracking-wide text-zinc-500">
                Stage: {roundStage.replace("-", " ")} {strictMode ? "· strict" : "· standard"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-zinc-400">Timer</p>
              <p className="font-mono text-xl font-semibold">{formatDuration(elapsedSeconds)}</p>
            </div>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="flex items-center gap-4">
              <AIAvatar speaking={isAiSpeaking} />
              <div className="flex-1">
                <p className="text-sm text-zinc-300">
                  {isAiSpeaking
                    ? "AI Interviewer is speaking..."
                    : isProcessing
                      ? "Analyzing response..."
                      : isRecording
                        ? "Listening — press Done speaking when you finish your answer"
                        : "Ready to start"}
                </p>
                <AudioWaveform active={isAiSpeaking || isRecording} />
              </div>
            </Card>
          </div>

          <ResumeUploadPanel visible={interviewType === "resume" && !isRecording} />
          <InterviewProgress
            current={interviewType === "vsat" ? Math.min(questionsCompleted, 8) : questionIndex}
            total={totalQuestions}
          />
          <TranscriptPanel transcript={transcript} interimText={interimText} />
          {showEvidencePanel ? (
            <EvidenceVerificationPanel
              visible={!isRecording && Boolean(latestCandidateAnswer)}
              mode={evidenceMode}
              interviewType={interviewType}
              questionText={latestQuestion}
              answerText={latestCandidateAnswer}
              followUpText={latestFollowUp}
            />
          ) : null}
          {interviewType === "vsat" && showVsatCameraPanel ? (
            <CameraVerificationPanel
              visible={showVsatCameraPanel}
              mode={cameraVerificationMode ?? "handwritten"}
              interviewType={interviewType}
              questionText={vsatPanelQuestion}
              answerText={latestCandidateAnswer}
              followUpText={vsatPanelFollowUp}
              onImageReady={startVisionEvaluation}
              onVerificationComplete={completeVisionVerification}
            />
          ) : null}
          <CodeEditorPanel visible={interviewType === "dsa"} />
          <InterviewControls
            isRecording={isRecording}
            isProcessing={isProcessing}
            isAiSpeaking={isAiSpeaking}
            hasAnswer={Boolean(interimText.trim())}
            isSupported={isSupported}
            onStart={start}
            onStop={() => {
              stop();
              router.push("/dashboard");
            }}
            onFinishSpeaking={finishSpeaking}
          />
        </section>

        <aside className="space-y-4">
          <ConfidenceMeter value={confidence} />
          <EvaluationCard score={score} />
          <TurnRubricCard rubric={lastTurnRubric} />
          <FillerWordChart
            counts={fillerWords}
            timeline={fillerTimeline}
            sessionStart={sessionStart}
          />
          <AnalyticsChart score={score} />
        </aside>
      </div>
    </main>
    </SebGate>
  );
}
