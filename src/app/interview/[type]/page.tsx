"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useParams } from "next/navigation";
import { AIAvatar } from "@/components/ai-avatar";
import { TranscriptPanel } from "@/components/transcript-panel";
import { ConfidenceMeter } from "@/components/confidence-meter";
import { AudioWaveform } from "@/components/audio-waveform";
import { InterviewControls } from "@/components/interview-controls";
import { EvaluationCard } from "@/components/evaluation-card";
import { AnalyticsChart } from "@/components/analytics-chart";
import { WebcamPreview } from "@/components/webcam-preview";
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
import { InterviewType } from "@/types/interview";
import { useSpeechInterview } from "@/hooks/useSpeechInterview";
import { interviewTypeMeta } from "@/lib/mock-data";
import { formatDuration } from "@/lib/utils";
import { SebGate } from "@/components/seb/seb-gate";

const validTypes: InterviewType[] = ["hr", "dsa", "system-design", "resume", "vsat"];

export default function InterviewPage() {
  const params = useParams<{ type: string }>();
  const { start, stop, finishSpeaking, isRecording, isSupported } = useSpeechInterview();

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
  } = useInterviewStore();

  const type = params.type as InterviewType;
  const meta = interviewTypeMeta[type] ?? interviewTypeMeta.hr;
  const sessionStart = useMemo(
    () => transcript[0]?.timestamp ?? Date.now(),
    [transcript]
  );

  useEffect(() => {
    if (validTypes.includes(type)) {
      setInterviewType(type);
    }
  }, [type, setInterviewType]);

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
            <WebcamPreview active={isRecording} />
          </div>

          <ResumeUploadPanel visible={interviewType === "resume" && !isRecording} />
          <InterviewProgress current={questionIndex} total={totalQuestions} />
          <TranscriptPanel transcript={transcript} interimText={interimText} />
          <CodeEditorPanel visible={interviewType === "dsa"} />
          <InterviewControls
            isRecording={isRecording}
            isProcessing={isProcessing}
            isAiSpeaking={isAiSpeaking}
            hasAnswer={Boolean(interimText.trim())}
            isSupported={isSupported}
            onStart={start}
            onStop={stop}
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
