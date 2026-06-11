"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { aiCapabilities } from "@/lib/mock-data";
import { Card } from "@/components/ui/card";

export function AICapabilitiesSection() {
  return (
    <section id="ai" className="">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold md:text-4xl mt-16">AI Interview Engine</h2>
            <p className="mb-5 py-3 text-zinc-400">
              Powered by Hugging Face models with a modular service layer. Runs in demo mode without
              an API key, or connects to Qwen2.5 for live inference.
            </p>
            <ul className=" space-y-3">
              {aiCapabilities.map((cap) => (
                <li key={cap} className="flex items-start gap-3 text-sm text-zinc-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                  {cap}
                </li>
              ))}
            </ul>
          </div>
          <Card className="relative overflow-hidden p-6">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-purple-500/5" />
            <div className="relative space-y-4 font-mono text-xs">
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-cyan-400"
              >
                → Speech-to-Text (Web Speech API)
              </motion.div>
              <div className="text-purple-400">→ LLM Processing (Hugging Face / Demo)</div>
              <div className="text-blue-400">→ Evaluation Engine (Heuristics)</div>
              <div className="text-emerald-400">→ Text-to-Speech (Browser Synthesis)</div>
              <div className="mt-4 rounded-lg bg-black/40 p-4 text-zinc-400">
                <p className="text-zinc-500">{"// Voice flow pipeline"}</p>
                <p className="mt-2">
                  candidate.speak() → transcribe() → generateReply() → evaluate() → speak()
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
