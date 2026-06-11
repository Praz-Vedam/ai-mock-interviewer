import { Card } from "@/components/ui/card";
import { EvaluationScore } from "@/types/interview";
import { getScoreColor, getScoreLabel, summarizeScore } from "@/services/evaluation-engine";

export function EvaluationCard({ score }: { score?: EvaluationScore }) {
  if (!score) {
    return (
      <Card>
        <h4 className="text-sm font-semibold text-zinc-200">Evaluation</h4>
        <p className="mt-2 text-sm text-zinc-500">Scores appear after your first response.</p>
      </Card>
    );
  }

  const metrics = [
    { label: "Technical Accuracy", value: score.technicalAccuracy },
    { label: "Communication", value: score.communication },
    { label: "Confidence", value: score.confidence },
    { label: "Reasoning", value: score.reasoning },
    { label: "Completeness", value: score.completeness },
  ];

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-zinc-200">Evaluation Snapshot</h4>
        <span className={`text-lg font-bold ${getScoreColor(score.overall)}`}>
          {score.overall}
        </span>
      </div>
      <p className={`mb-3 text-xs ${getScoreColor(score.overall)}`}>
        {getScoreLabel(score.overall)} · {summarizeScore(score)}
      </p>
      <div className="grid grid-cols-2 gap-2">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-xl border border-white/10 bg-black/20 p-3">
            <p className="text-[11px] uppercase tracking-wide text-zinc-500">{m.label}</p>
            <div className="mt-2 flex items-end justify-between gap-2">
              <span className="text-2xl font-semibold text-white">{m.value}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-purple-500"
                  style={{ width: `${m.value}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
