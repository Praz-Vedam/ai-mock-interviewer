import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";

export function AudioWaveform({ active }: { active: boolean }) {
  const bars = [10, 18, 12, 24, 16, 20, 8, 14];
  return (
    <Card className="flex h-20 items-end gap-2">
      {bars.map((bar, i) => (
        <motion.div
          key={i}
          animate={{ height: active ? [8, bar, 12] : 6 }}
          transition={{ repeat: active ? Infinity : 0, duration: 0.9, delay: i * 0.04 }}
          className="w-2 rounded-full bg-cyan-400/80"
        />
      ))}
    </Card>
  );
}
