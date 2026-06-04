import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CTASection() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-4xl px-6">
        <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-cyan-500/10 via-transparent to-purple-500/10 p-10 text-center backdrop-blur-xl md:p-14">
          <h2 className="text-3xl font-bold md:text-4xl">Ready to ace your next interview?</h2>
          <p className="mx-auto mt-4 max-w-xl text-zinc-400">
            Start practicing with AI-powered mock interviews. Free, open-source, and demo-ready.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/dashboard">
              <Button size="lg" className="gap-2">
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/interview/hr">
              <Button variant="outline" size="lg">
                Start HR Interview
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
