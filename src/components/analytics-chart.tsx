"use client";

import { ResponsiveContainer, Radar, RadarChart, PolarGrid, PolarAngleAxis } from "recharts";
import { EvaluationScore } from "@/types/interview";
import { Card } from "@/components/ui/card";

export function AnalyticsChart({ score }: { score?: EvaluationScore }) {
  if (!score) return null;
  const data = [
    { metric: "Tech", value: score.technicalAccuracy },
    { metric: "Comm", value: score.communication },
    { metric: "Conf", value: score.confidence },
    { metric: "Reason", value: score.reasoning },
    { metric: "Comp", value: score.completeness },
  ];
  return (
    <Card className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data}>
          <PolarGrid stroke="rgba(255,255,255,0.2)" />
          <PolarAngleAxis dataKey="metric" tick={{ fill: "#d4d4d8", fontSize: 12 }} />
          <Radar dataKey="value" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.4} />
        </RadarChart>
      </ResponsiveContainer>
    </Card>
  );
}
