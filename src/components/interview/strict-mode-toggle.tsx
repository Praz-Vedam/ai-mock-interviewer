"use client";

import { useInterviewStore } from "@/store/interview-store";

export function StrictModeToggle({ disabled }: { disabled?: boolean }) {
  const { strictMode, setStrictMode } = useInterviewStore();

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => setStrictMode(!strictMode)}
      className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-black/20 px-2.5 py-1 text-xs text-zinc-300 transition hover:bg-white/10 disabled:pointer-events-none disabled:opacity-50"
      aria-pressed={strictMode}
    >
      <span
        className={`h-2 w-2 rounded-full ${strictMode ? "bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.7)]" : "bg-zinc-600"}`}
      />
      FAANG Strict
    </button>
  );
}
