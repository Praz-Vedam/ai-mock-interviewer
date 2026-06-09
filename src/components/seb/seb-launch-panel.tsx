"use client";

import { Download, Shield } from "lucide-react";
import type { InterviewType } from "@/types/interview";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const SEB_REQUIRED = process.env.NEXT_PUBLIC_SEB_REQUIRED === "true";

interface SebLaunchPanelProps {
  interviewType?: InterviewType;
}

export function SebLaunchPanel({ interviewType = "hr" }: SebLaunchPanelProps) {
  if (!SEB_REQUIRED) return null;

  return (
    <Card className="border-cyan-500/20 bg-cyan-500/5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Shield className="mt-0.5 h-6 w-6 shrink-0 text-cyan-300" />
          <div>
            <h3 className="font-semibold text-white">Proctored mode (Safe Exam Browser)</h3>
            <p className="mt-1 text-sm text-zinc-400">
              Download a fresh config and launch inside SEB 3.4+ for macOS. Re-download if you saw
              a classic WebView warning.
            </p>
          </div>
        </div>
        <a href={`/api/seb/config?type=${interviewType}`} download>
          <Button variant="outline" className="gap-2 whitespace-nowrap">
            <Download className="h-4 w-4" />
            Download SEB config
          </Button>
        </a>
      </div>
    </Card>
  );
}
