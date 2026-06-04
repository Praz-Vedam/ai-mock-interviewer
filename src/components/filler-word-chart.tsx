"use client";

import { FillerTimelineEntry } from "@/types/interview";
import { FILLER_WORDS } from "@/utils/filler-words";
import { Card } from "@/components/ui/card";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface FillerWordChartProps {
  counts: Record<string, number>;
  timeline: FillerTimelineEntry[];
  sessionStart?: number;
}

export function FillerWordChart({ counts, timeline, sessionStart }: FillerWordChartProps) {
  const barData = FILLER_WORDS.map((word) => ({
    word,
    count: counts[word] ?? 0,
  }));

  const total = barData.reduce((s, d) => s + d.count, 0);
  const start = sessionStart ?? timeline[0]?.timestamp ?? Date.now();

  const timelineData = timeline.slice(-20).map((entry, i) => ({
    index: i + 1,
    second: Math.round((entry.timestamp - start) / 1000),
    word: entry.word,
  }));

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-zinc-200">Filler Words</h4>
        <span className="text-xs text-zinc-400">Total: {total}</span>
      </div>
      <ResponsiveContainer width="100%" height={120}>
        <BarChart data={barData}>
          <XAxis dataKey="word" tick={{ fill: "#a1a1aa", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis hide />
          <Tooltip
            contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 8 }}
            labelStyle={{ color: "#e4e4e7" }}
          />
          <Bar dataKey="count" fill="#38bdf8" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      {timelineData.length > 0 && (
        <p className="mt-2 text-xs text-zinc-500">
          Latest: {timelineData[timelineData.length - 1]?.word} at{" "}
          {timelineData[timelineData.length - 1]?.second}s
        </p>
      )}
    </Card>
  );
}
