"use client";

import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { LucideIcon } from "lucide-react";
import { landingFeatures } from "@/lib/mock-data";
import { Card } from "@/components/ui/card";

export function FeaturesSection() {
  return (
    <section id="features" className="py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-12 mt-40 text-center">
          <h2 className="text-3xl font-bold md:text-4xl">Built for serious practice</h2>
          <p className="mt-3 text-zinc-400">Everything you need for a realistic interview experience.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {landingFeatures.map((feature, i) => {
            const Icon = (Icons[feature.icon as keyof typeof Icons] ?? Icons.Star) as LucideIcon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <Card className="h-full transition hover:border-cyan-500/30">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20">
                    <Icon className="h-5 w-5 text-cyan-300" />
                  </div>
                  <h3 className="font-semibold text-white">{feature.title}</h3>
                  <p className="mt-2 text-sm text-zinc-400">{feature.description}</p>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
