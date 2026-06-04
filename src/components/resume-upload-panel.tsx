"use client";

import { useInterviewStore } from "@/store/interview-store";
import { Card } from "@/components/ui/card";

export function ResumeUploadPanel({ visible }: { visible: boolean }) {
  const { resumeText, setResumeText } = useInterviewStore();

  if (!visible) return null;

  return (
    <Card>
      <p className="text-sm font-medium text-white">Resume context</p>
      <p className="mt-1 text-xs text-zinc-400">
        Paste resume highlights so the AI can ask project-specific follow-ups.
      </p>
      <textarea
        value={resumeText}
        onChange={(e) => setResumeText(e.target.value)}
        placeholder="e.g. Led migration of monolith to microservices at Acme Corp. Stack: Next.js, Postgres, Redis..."
        className="mt-3 min-h-[100px] w-full resize-y rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-cyan-500/40 focus:outline-none focus:ring-1 focus:ring-cyan-500/30"
        aria-label="Resume text for interview context"
      />
    </Card>
  );
}
