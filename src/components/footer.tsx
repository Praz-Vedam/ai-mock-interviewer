import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-white/5 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-zinc-500 md:flex-row">
        <p>© 2026 Intervue AI — AI Mock Interviewer POC</p>
        <div className="flex gap-6">
          <Link href="/dashboard" className="hover:text-zinc-300">Dashboard</Link>
          <Link href="/interview/hr" className="hover:text-zinc-300">Start Interview</Link>
        </div>
      </div>
    </footer>
  );
}
