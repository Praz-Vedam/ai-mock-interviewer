import { Card } from "@/components/ui/card";
import { TurnRubricFeedback } from "@/types/interview";

export function TurnRubricCard({ rubric }: { rubric?: TurnRubricFeedback }) {
  if (!rubric) {
    return (
      <Card>
        <h4 className="text-sm font-semibold text-zinc-200">Turn Rubric</h4>
        <p className="mt-2 text-sm text-zinc-500">Per-turn FAANG rubric appears after your first answer.</p>
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-zinc-200">Turn Rubric</h4>
        <span className="text-sm font-semibold text-cyan-300">{rubric.score}</span>
      </div>
      <p className="mt-1 text-xs uppercase tracking-wide text-zinc-500">Stage: {rubric.stage.replace("-", " ")}</p>

      <div className="mt-3 space-y-2">
        <p className="text-xs font-medium text-emerald-300">Strengths</p>
        {rubric.strengths.length ? (
          rubric.strengths.map((item) => (
            <p key={item} className="text-xs text-zinc-300">- {item}</p>
          ))
        ) : (
          <p className="text-xs text-zinc-500">- Not enough signal yet.</p>
        )}
      </div>

      <div className="mt-3 space-y-2">
        <p className="text-xs font-medium text-amber-300">Improve Next</p>
        {rubric.gaps.map((item) => (
          <p key={item} className="text-xs text-zinc-300">- {item}</p>
        ))}
      </div>

      <div className="mt-3 rounded-lg border border-cyan-500/20 bg-cyan-500/5 p-2.5">
        <p className="text-xs text-cyan-200">Next probe: {rubric.probe}</p>
      </div>
    </Card>
  );
}
