"use client";

import { useInterviewStore } from "@/store/interview-store";
import { ModelProvider } from "@/types/interview";
import { cn } from "@/lib/utils";

const providers: { id: ModelProvider; label: string }[] = [
  { id: "auto", label: "Auto" },
  { id: "ollama", label: "Ollama" },
  { id: "grok", label: "Grok" },
  { id: "groq", label: "Groq" },
  { id: "huggingface", label: "HF" },
];

export function ModelProviderSelector({ disabled }: { disabled?: boolean }) {
  const { modelProvider, setModelProvider } = useInterviewStore();

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-zinc-500">Model</span>
      <div className="flex rounded-lg border border-white/10 bg-black/20 p-0.5">
        {providers.map((provider) => (
          <button
            key={provider.id}
            type="button"
            disabled={disabled}
            onClick={() => setModelProvider(provider.id)}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium transition",
              modelProvider === provider.id
                ? "bg-gradient-to-r from-fuchsia-500/30 to-cyan-500/30 text-white"
                : "text-zinc-400 hover:text-zinc-200",
              disabled && "pointer-events-none opacity-50"
            )}
          >
            {provider.label}
          </button>
        ))}
      </div>
    </div>
  );
}
