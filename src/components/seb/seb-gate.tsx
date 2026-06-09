"use client";

import { ShieldAlert, ShieldCheck, Download, RefreshCw } from "lucide-react";
import type { InterviewType } from "@/types/interview";
import { useSebSession } from "@/hooks/useSebSession";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface SebGateProps {
  interviewType: InterviewType;
  children: React.ReactNode;
}

export function SebGate({ interviewType, children }: SebGateProps) {
  const { loading, required, allowed, inSeb, configValid, sebVersion, refresh } =
    useSebSession(interviewType);

  if (!required) return <>{children}</>;
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6">
        <Card className="max-w-lg p-8 text-center">
          <p className="text-zinc-400">Verifying Safe Exam Browser session…</p>
        </Card>
      </main>
    );
  }

  if (allowed) {
    return (
      <>
        <div className="border-b border-emerald-500/20 bg-emerald-500/10">
          <div className="mx-auto flex max-w-6xl items-center gap-2 px-6 py-2 text-xs text-emerald-200">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            <span>
              Secure exam mode active
              {sebVersion ? ` · ${sebVersion}` : ""}
            </span>
          </div>
        </div>
        {children}
      </>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <Card className="max-w-xl space-y-6 p-8">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-8 w-8 shrink-0 text-amber-400" />
          <div>
            <h1 className="text-2xl font-bold">Safe Exam Browser required</h1>
            <p className="mt-2 text-sm text-zinc-400">
              This interview runs in a locked-down environment. Install Safe Exam Browser, download
              the config file below, and open it to launch the session.
            </p>
          </div>
        </div>

        <ul className="list-inside list-decimal space-y-2 text-sm text-zinc-300">
          <li>
            Install{" "}
            <a
              href="https://safeexambrowser.org/download_en.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-300 underline-offset-2 hover:underline"
            >
              Safe Exam Browser 3.4+ for macOS
            </a>
          </li>
          <li>Download a fresh interview config file for this round</li>
          <li>Open the .seb file (double-click or drag into SEB)</li>
          <li>Return here inside SEB to start the interview</li>
        </ul>

        <p className="text-xs text-zinc-500">
          On Mac, if you see a &quot;classic WebView&quot; warning, delete any old .seb configs and
          download a new one — this app now uses the modern WKWebView engine required by macOS.
        </p>

        <div className="rounded-lg border border-white/10 bg-white/5 p-4 text-xs text-zinc-400">
          <p>
            Status: {inSeb ? "running in SEB" : "not detected in SEB"} ·{" "}
            {configValid ? "config verified" : "config not verified"}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <a href={`/api/seb/config?type=${interviewType}`} download>
            <Button className="gap-2">
              <Download className="h-4 w-4" />
              Download SEB config
            </Button>
          </a>
          <Button variant="outline" className="gap-2" onClick={() => void refresh()}>
            <RefreshCw className="h-4 w-4" />
            Re-check session
          </Button>
        </div>
      </Card>
    </main>
  );
}
