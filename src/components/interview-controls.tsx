"use client";

import { ArrowRight, Mic, MicOff, Square } from "lucide-react";
import { Button } from "@/components/ui/button";

export function InterviewControls({
  isRecording,
  isProcessing,
  isAiSpeaking,
  hasAnswer,
  isSupported,
  onStart,
  onStop,
  onFinishSpeaking,
}: {
  isRecording: boolean;
  isProcessing?: boolean;
  isAiSpeaking?: boolean;
  hasAnswer?: boolean;
  isSupported?: boolean;
  onStart: () => void;
  onStop: () => void;
  onFinishSpeaking?: () => void;
}) {
  const canSubmit =
    isRecording && !isProcessing && !isAiSpeaking && hasAnswer && onFinishSpeaking;
  if (!isSupported) {
    return (
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
        Voice interviews require Chrome or Edge. Web Speech API is not available in this browser.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {isRecording ? (
        <>
          <Button
            className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600"
            onClick={onFinishSpeaking}
            disabled={!canSubmit}
          >
            <ArrowRight className="mr-2 h-4 w-4" />
            {isProcessing
              ? "Processing..."
              : isAiSpeaking
                ? "Wait for interviewer..."
                : "Done speaking — next question"}
          </Button>
          <Button
            variant="outline"
            className="w-full border-rose-500/30 text-rose-200 hover:bg-rose-500/10"
            onClick={onStop}
            disabled={isProcessing}
          >
            <Square className="mr-2 h-4 w-4" />
            End interview
          </Button>
        </>
      ) : (
        <Button className="w-full" onClick={onStart}>
          <Mic className="mr-2 h-4 w-4" />
          Start Interview
        </Button>
      )}
      <p className="text-center text-xs text-zinc-500">
        {isRecording ? (
          <>
            <kbd className="rounded bg-white/10 px-1.5 py-0.5">Enter</kbd> when done speaking ·{" "}
            <kbd className="rounded bg-white/10 px-1.5 py-0.5">Shift</kbd> +{" "}
            <kbd className="rounded bg-white/10 px-1.5 py-0.5">Space</kbd> to end ·{" "}
            <kbd className="rounded bg-white/10 px-1.5 py-0.5">Esc</kbd> to stop
          </>
        ) : (
          <>
            <kbd className="rounded bg-white/10 px-1.5 py-0.5">Shift</kbd> +{" "}
            <kbd className="rounded bg-white/10 px-1.5 py-0.5">Space</kbd> to start
          </>
        )}
      </p>
      {isRecording && !isAiSpeaking && !isProcessing && (
        <div className="flex items-center justify-center gap-2 text-xs text-emerald-400">
          <MicOff className="h-3 w-3" />
          {hasAnswer ? "Tap done when you finish your answer" : "Speak, then mark when you're done"}
        </div>
      )}
    </div>
  );
}
