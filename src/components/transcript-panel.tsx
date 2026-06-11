"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TranscriptEntry } from "@/types/interview";
import { Card } from "@/components/ui/card";

export function TranscriptPanel({
  transcript,
  interimText,
}: {
  transcript: TranscriptEntry[];
  interimText?: string;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);

  console.log("[UI] TranscriptPanel render", {
    transcriptLength: transcript.length,
    interimText: interimText ?? "(empty)",
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcript, interimText]);

  const roleColors: Record<string, string> = {
    candidate: "text-emerald-300",
    interviewer: "text-cyan-300",
    system: "text-amber-300",
  };

  return (
    <Card className="flex h-[360px] flex-col">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-sm font-medium text-zinc-300">Live Transcript</h4>
        <span className="text-xs text-zinc-500">Captions enabled</span>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto pr-1 text-sm">
        {transcript.length === 0 && !interimText ? (
          <p className="text-zinc-500">Transcript appears here once the interview starts.</p>
        ) : (
          <>
            {transcript.map((entry) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-lg bg-white/5 px-3 py-2"
              >
                <span className={`mr-2 text-xs font-medium uppercase ${roleColors[entry.role]}`}>
                  {entry.role}
                </span>
                <span className="text-zinc-100">{entry.text}</span>
              </motion.div>
            ))}
            <AnimatePresence>
              {interimText && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="rounded-lg border border-dashed border-emerald-500/30 px-3 py-2"
                >
                  <span className="mr-2 text-xs font-medium uppercase text-emerald-400/70">
                    candidate
                  </span>
                  <span className="text-zinc-400 italic">{interimText}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
        <div ref={bottomRef} />
      </div>
    </Card>
  );
}
