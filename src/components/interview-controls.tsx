"use client";

import { Mic, MicOff, Square } from "lucide-react";
import { Button } from "@/components/ui/button";

export function InterviewControls({
  isRecording,
  isProcessing,
  isSupported,
  onStart,
  onStop,
}: {
  isRecording: boolean;
  isProcessing?: boolean;
  isSupported?: boolean;
  onStart: () => void;
  onStop: () => void;
}) {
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
        <Button
          className="w-full bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600"
          onClick={onStop}
          disabled={isProcessing}
        >
          <Square className="mr-2 h-4 w-4" />
          {isProcessing ? "Processing..." : "End Interview"}
        </Button>
      ) : (
        <Button className="w-full" onClick={onStart}>
          <Mic className="mr-2 h-4 w-4" />
          Start Interview
        </Button>
      )}
      <p className="text-center text-xs text-zinc-500">
        <kbd className="rounded bg-white/10 px-1.5 py-0.5">Shift</kbd> +{" "}
        <kbd className="rounded bg-white/10 px-1.5 py-0.5">Space</kbd> to toggle ·{" "}
        <kbd className="rounded bg-white/10 px-1.5 py-0.5">Esc</kbd> to stop
      </p>
      {isRecording && (
        <div className="flex items-center justify-center gap-2 text-xs text-red-400">
          <MicOff className="h-3 w-3" />
          Recording active
        </div>
      )}
    </div>
  );
}
