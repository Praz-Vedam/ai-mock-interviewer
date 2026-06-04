import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";

function getConfidenceLabel(value: number): string {
  if (value >= 85) return "High";
  if (value >= 70) return "Moderate";
  if (value >= 55) return "Building";
  return "Low";
}

export function ConfidenceMeter({ value }: { value: number }) {
  const label = getConfidenceLabel(value);
  const color =
    value >= 85 ? "text-emerald-400" : value >= 70 ? "text-cyan-400" : "text-amber-400";

  return (
    <Card>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="text-zinc-300">Confidence Score</span>
        <span className={`font-semibold ${color}`}>
          {value}% · {label}
        </span>
      </div>
      <Progress value={value} />
      <p className="mt-2 text-xs text-zinc-500">
        Based on speaking speed, pauses, latency, and fluency
      </p>
    </Card>
  );
}
