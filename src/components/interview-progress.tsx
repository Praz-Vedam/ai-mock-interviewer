import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";

export function InterviewProgress({
  current,
  total,
}: {
  current: number;
  total: number;
}) {
  const pct = Math.min(100, Math.round((current / total) * 100));
  return (
    <Card>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="text-zinc-300">Interview Progress</span>
        <span className="font-medium text-white">
          {current}/{total} questions
        </span>
      </div>
      <Progress value={pct} />
    </Card>
  );
}
