import Link from "next/link";
import { LogoMark } from "./Logo";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-rule">
      <div className="mx-auto max-w-[1600px] px-5 py-10 grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2">
            <LogoMark size={20} />
            <span className="font-display text-[17px] font-semibold">CareerGuide</span>
          </div>
          <p className="mt-3 max-w-sm text-[14px] text-ink-2">
            Map out what to learn, take it one station at a time, and walk into interviews prepared.
          </p>
        </div>
        <div>
          <p className="label-mono mb-3">Learn</p>
          <ul className="space-y-1.5 text-[14px]">
            <li><Link className="text-ink-2 hover:text-ink" href="/">Course index</Link></li>
            <li><Link className="text-ink-2 hover:text-ink" href="/roadmap">Build a roadmap</Link></li>
            <li><Link className="text-ink-2 hover:text-ink" href="/dashboard">Your progress</Link></li>
          </ul>
        </div>
        <div>
          <p className="label-mono mb-3">Prepare</p>
          <ul className="space-y-1.5 text-[14px]">
            <li><Link className="text-ink-2 hover:text-ink" href="/interview">Interview categories</Link></li>
            <li><Link className="text-ink-2 hover:text-ink" href="/interview/dsa-cpp">DSA in C++</Link></li>
            <li><Link className="text-ink-2 hover:text-ink" href="/interview/system-design">System design</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-rule">
        <div className="mx-auto max-w-[1600px] px-5 py-4 flex flex-wrap justify-between gap-2 label-mono">
          <span>© 2026 CareerGuide</span>
          <span>Roadmaps and questions are AI-generated — double-check before you rely on them</span>
        </div>
      </div>
    </footer>
  );
}
