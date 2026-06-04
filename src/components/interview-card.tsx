"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, LucideIcon } from "lucide-react";
import * as Icons from "lucide-react";
import { InterviewType } from "@/types/interview";
import { interviewTypeMeta } from "@/lib/mock-data";
import { Card } from "@/components/ui/card";

export function InterviewCard({
  type,
  title,
  description,
  score,
}: {
  type: InterviewType;
  title: string;
  description: string;
  score?: number;
}) {
  const meta = interviewTypeMeta[type];
  const Icon = (Icons[meta.icon as keyof typeof Icons] ?? Icons.Circle) as LucideIcon;

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 300 }}>
      <Card className="group relative overflow-hidden">
        <div
          className={`absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br ${meta.color} opacity-20 blur-2xl transition group-hover:opacity-40`}
        />
        <div className="flex items-start gap-4">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${meta.color}`}
          >
            <Icon className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">{title}</h3>
              {score !== undefined && (
                <span className="rounded-full bg-cyan-500/10 px-2 py-0.5 text-xs font-medium text-cyan-300">
                  {score}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-zinc-400">{description}</p>
            <Link
              href={`/interview/${type}`}
              className="mt-4 inline-flex items-center gap-1 text-sm text-cyan-300 transition hover:text-cyan-200"
            >
              Start {meta.label}
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
