import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto py-8">
      <div className="mx-auto max-w-4xl px-6">
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/5 bg-white/5 px-6 py-5 text-sm text-zinc-500 md:flex-row">
          <p>© 2026 Intervue AI — AI Mock Interviewer POC</p>

          <div className="flex gap-6">
            <Link href="/dashboard" className="hover:text-zinc-300">
              Dashboard
            </Link>
            <Link href="/interview/hr" className="hover:text-zinc-300">
              Start Interview
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}