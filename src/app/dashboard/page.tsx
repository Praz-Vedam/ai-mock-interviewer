"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, TrendingUp, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { InterviewCard } from "@/components/interview-card";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { SebLaunchPanel } from "@/components/seb/seb-launch-panel";
import { useInterviewHistoryStore } from "@/store/interview-history-store";
import { mockAnalytics, mockPastInterviews } from "@/lib/mock-data";
import { getScoreColor } from "@/services/evaluation-engine";
import { formatDuration } from "@/lib/utils";

export default function DashboardPage() {
  const sessions = useInterviewHistoryStore((state) => state.sessions);
  const analytics = useMemo(() => {
    if (!sessions.length) return mockAnalytics;

    const totalScore = sessions.reduce((sum, session) => sum + (session.score?.overall ?? 0), 0);
    const totalConfidence = sessions.reduce((sum, session) => sum + (session.confidence ?? 0), 0);
    const totalDuration = sessions.reduce((sum, session) => sum + (session.durationSeconds ?? 0), 0);
    const latest = sessions[0]?.score?.overall ?? 0;
    const previous = sessions[1]?.score?.overall ?? latest;

    return {
      totalInterviews: sessions.length,
      averageScore: sessions.length ? Math.round(totalScore / sessions.length) : 0,
      confidenceTrend: Math.round(
        (latest - previous) || (totalConfidence / Math.max(1, sessions.length) - 70)
      ),
      hoursPracticed: Math.round((totalDuration / 3600) * 10) / 10,
    };
  }, [sessions]);

  const visibleHistory = useMemo(() => {
    if (!sessions.length) return mockPastInterviews;

    return sessions.map((session) => ({
      id: session.id,
      type: session.type,
      title: session.title,
      score: session.score.overall,
      date: new Date(session.startedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      duration: formatDuration(session.durationSeconds),
      confidence: session.confidence,
      verification: session.verificationResults[0],
    }));
  }, [sessions]);

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Interview Dashboard</h1>
            <p className="mt-2 text-zinc-400">
              Track sessions, score trends, and launch a new round from the latest history.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/profile">
              <Button variant="outline" className="gap-2">
                Profile
              </Button>
            </Link>
            <Link href="/interview/hr">
              <Button className="gap-2">Start Instant Interview</Button>
            </Link>
          </div>
        </div>

        <SebLaunchPanel />

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <p className="text-sm text-zinc-400">Total Interviews</p>
            <p className="mt-2 text-3xl font-semibold">{analytics.totalInterviews}</p>
          </Card>
          <Card>
            <p className="text-sm text-zinc-400">Average Score</p>
            <p className={`mt-2 text-3xl font-semibold ${getScoreColor(analytics.averageScore)}`}>
              {analytics.averageScore}
            </p>
          </Card>
          <Card>
            <p className="text-sm text-zinc-400">Confidence Trend</p>
            <p className="mt-2 flex items-center gap-1 text-3xl font-semibold text-cyan-300">
              <TrendingUp className="h-6 w-6" />
              {analytics.confidenceTrend >= 0 ? "+" : ""}
              {analytics.confidenceTrend}%
            </p>
          </Card>
          <Card>
            <p className="text-sm text-zinc-400">Hours Practiced</p>
            <p className="mt-2 text-3xl font-semibold">{analytics.hoursPracticed}h</p>
          </Card>
        </section>

        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Previous Interviews</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Sessions persist locally and include verification outcomes when enabled.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified history
            </span>
          </div>
          <div className="space-y-3">
            {visibleHistory.map((interview) => (
              <Card
                key={interview.id}
                className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <p className="font-medium text-white">{interview.title}</p>
                  <p className="text-sm text-zinc-400">
                    {interview.date} · {interview.duration} · Confidence {interview.confidence}%
                  </p>
                  {interview.verification ? (
                    <p className="text-xs text-emerald-300">
                      Verification {interview.verification.totalScore}/3 ·{" "}
                      {interview.verification.feedback}
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-2xl font-bold ${getScoreColor(interview.score)}`}>
                    {interview.score}
                  </span>
                  <Link href={`/interview/${interview.type}`}>
                    <Button variant="outline" size="sm">
                      Retry
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold">Start New Interview</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <InterviewCard type="hr" title="HR Interview" description="Simulate recruiter and hiring manager rounds." />
            <InterviewCard type="dsa" title="DSA Interview" description="Sharpen coding and algorithm communication." />
            <InterviewCard
              type="system-design"
              title="System Design Interview"
              description="Practice architecture whiteboard conversations."
            />
            <InterviewCard
              type="resume"
              title="Resume-Based Interview"
              description="Role-specific drilling from your resume context."
            />
            <InterviewCard
              type="vsat"
              title="VSAT Interview"
              description="Vedam admissions interview with mathematics, aptitude, logical reasoning, and general awareness."
            />
          </div>
        </section>

        <Link href="/" className="mt-8 inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white">
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>
      </main>
      <Footer />
    </>
  );
}
