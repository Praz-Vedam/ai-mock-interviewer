import Link from "next/link";
import { ArrowLeft, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { InterviewCard } from "@/components/interview-card";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { mockAnalytics, mockPastInterviews } from "@/lib/mock-data";
import { getScoreColor } from "@/services/evaluation-engine";
import { SebLaunchPanel } from "@/components/seb/seb-launch-panel";

export default function DashboardPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Interview Dashboard</h1>
            <p className="mt-2 text-zinc-400">
              Track sessions, performance trends, and launch new rounds.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/profile">
              <Button variant="outline" className="gap-2">
                Profile
              </Button>
            </Link>
            <Link href="/interview/hr">
              <Button className="gap-2">
                Start Instant Interview
              </Button>
            </Link>
          </div>
        </div>

        <SebLaunchPanel />

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <p className="text-sm text-zinc-400">Total Interviews</p>
            <p className="mt-2 text-3xl font-semibold">{mockAnalytics.totalInterviews}</p>
          </Card>
          <Card>
            <p className="text-sm text-zinc-400">Average Score</p>
            <p className={`mt-2 text-3xl font-semibold ${getScoreColor(mockAnalytics.averageScore)}`}>
              {mockAnalytics.averageScore}
            </p>
          </Card>
          <Card>
            <p className="text-sm text-zinc-400">Confidence Trend</p>
            <p className="mt-2 flex items-center gap-1 text-3xl font-semibold text-cyan-300">
              <TrendingUp className="h-6 w-6" />+{mockAnalytics.confidenceTrend}%
            </p>
          </Card>
          <Card>
            <p className="text-sm text-zinc-400">Hours Practiced</p>
            <p className="mt-2 text-3xl font-semibold">{mockAnalytics.hoursPracticed}h</p>
          </Card>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold">Previous Interviews</h2>
          <div className="mt-4 space-y-3">
            {mockPastInterviews.map((interview) => (
              <Card key={interview.id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-white">{interview.title}</p>
                  <p className="text-sm text-zinc-400">
                    {interview.date} · {interview.duration} · Confidence {interview.confidence}%
                  </p>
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
            <InterviewCard type="system-design" title="System Design Interview" description="Practice architecture whiteboard conversations." />
            <InterviewCard type="resume" title="Resume-Based Interview" description="Role-specific drilling from your resume context." />
            <InterviewCard type="vsat" title="VSAT Interview" description="Class 12 maths, logical reasoning, and Vedam admissions flow." />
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
