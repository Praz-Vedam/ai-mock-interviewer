import { InterviewCard } from "@/components/interview-card";

export function InterviewTypesSection() {
  return (
    <section id="types" className="py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mt-30 text-center">
          <h2 className="text-3xl font-bold md:text-4xl">Interview Types</h2>
          <p className="mt-3 text-zinc-400">
            Separate prompt strategies and evaluation logic for each round.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 mt-9">
          <InterviewCard
            type="hr"
            title="HR Interview"
            description="Behavioral depth, communication, and role-fit assessment."
          />
          <InterviewCard
            type="dsa"
            title="DSA Interview"
            description="Problem-solving, complexity analysis, and coding clarity."
          />
          <InterviewCard
            type="system-design"
            title="System Design Interview"
            description="Architecture, trade-offs, scalability, and reliability."
          />
          <InterviewCard
            type="resume"
            title="Resume-Based Interview"
            description="Project-driven probing based on your professional profile."
          />
          <InterviewCard
            type="vsat"
            title="VSAT Interview"
            description="Vedam admissions with Class 12 maths, logical reasoning, motivation, and fit."
          />
        </div>
      </div>
    </section>
  );
}
