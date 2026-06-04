import { Card } from "@/components/ui/card";
import { EvaluationScore } from "@/types/interview";
import { getScoreColor, getScoreLabel } from "@/services/evaluation-engine";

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
    { label: "Communication", value: score.communication },
    { label: "Technical Clarity", value: score.technicalClarity },
    { label: "Confidence", value: score.confidence },
    { label: "Completeness", value: score.completeness },
    { label: "Filler Usage", value: score.fillerUsage },
  ];

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-zinc-200">Evaluation Snapshot</h4>
        <span className={`text-lg font-bold ${getScoreColor(score.overall)}`}>
          {score.overall}
        </span>
      </div>
      <p className={`mb-3 text-xs ${getScoreColor(score.overall)}`}>{getScoreLabel(score.overall)}</p>
      <div className="space-y-2">
        {metrics.map((m) => (
          <div key={m.label} className="flex items-center justify-between text-sm">
            <span className="text-zinc-400">{m.label}</span>
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-purple-500"
                  style={{ width: `${m.value}%` }}
                />
              </div>
              <span className="w-6 text-right text-zinc-300">{m.value}</span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
