"use client";

import { DifficultyLevel } from "@/types/interview";
import { useInterviewStore } from "@/store/interview-store";
import { cn } from "@/lib/utils";

const levels: { id: DifficultyLevel; label: string }[] = [
  { id: "easy", label: "Easy" },
  { id: "medium", label: "Medium" },
  { id: "hard", label: "Hard" },
];

export function DifficultySelector({ disabled }: { disabled?: boolean }) {
  const { difficulty, setDifficulty } = useInterviewStore();

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-zinc-500">Difficulty</span>
      <div className="flex rounded-lg border border-white/10 bg-black/20 p-0.5">
        {levels.map((level) => (
          <button
            key={level.id}
            type="button"
            disabled={disabled}
            onClick={() => setDifficulty(level.id)}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium transition",
              difficulty === level.id
                ? "bg-gradient-to-r from-cyan-500/30 to-purple-500/30 text-white"
                : "text-zinc-400 hover:text-zinc-200",
              disabled && "pointer-events-none opacity-50"
            )}
          >
            {level.label}
          </button>
        ))}
      </div>
    </div>
  );
}
