import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HomeIndex from "@/components/home/HomeIndex";
import HeroMap from "@/components/home/HeroMap";
import { ALL_COURSES, CATALOG } from "@/lib/catalog";
import { btn, LineBadge } from "@/components/ui/primitives";

const STEPS = [
  { n: "1", line: "amber", title: "Pick a destination", text: "A preset course, or type any skill you want to learn." },
  { n: "2", line: "blue", title: "Ride it station by station", text: "Modules in order, with notes and videos at every stop." },
  { n: "3", line: "green", title: "Track it, then practise", text: "Tick off stations and rehearse real interview questions." },
];

export default function HomePage() {
  return (
    <>
      <section className="mx-auto max-w-[1640px] px-3 sm:px-5 pt-4 sm:pt-6">
        <div className="relative overflow-hidden rounded-[22px] bg-night text-[#f1efe9] ring-1 ring-white/5">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] items-center">
            <div className="px-6 pt-10 pb-4 sm:px-10 lg:py-16">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] ring-1 ring-white/10 px-3 py-1 font-mono text-[12px] text-[#c9ccd4]">
                <span className="size-1.5 rounded-full bg-[var(--l-green)]" aria-hidden="true" />
                {ALL_COURSES.length} routes · {CATALOG.length} lines · any skill on request
              </p>
              <h1 className="title-display mt-6 text-[44px] leading-[1.03] sm:text-[60px] lg:text-[68px]">
                Map your career, <span className="text-signal italic">one stop</span> at a time.
              </h1>
              <p className="mt-5 max-w-md text-[17px] leading-relaxed text-[#b4b8c2]">
                Pick a destination and get a route of what to learn, in what order — with notes, videos and progress
                at every station.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/roadmap" className={`${btn.primary} h-12 px-5 text-[15.5px]`}>
                  Build my roadmap <ArrowRight size={17} />
                </Link>
                <a
                  href="#lines"
                  className="inline-flex h-12 items-center rounded-control px-5 text-[15.5px] font-medium text-white ring-1 ring-white/15 hover:bg-white/[0.06] transition-colors"
                >
                  Browse the lines
                </a>
              </div>
            </div>
            <div className="px-3 pb-6 sm:px-6 lg:py-8 lg:pr-8">
              <HeroMap />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1640px] px-3 sm:px-5 pt-4">
        <ol className="grid gap-3 md:grid-cols-3" aria-label="How it works">
          {STEPS.map((s) => (
            <li key={s.n} className="flex gap-4 rounded-card border border-rule bg-card p-5 shadow-card">
              <LineBadge line={s.line} size={34}>
                {s.n}
              </LineBadge>
              <div>
                <p className="font-medium text-[16px] leading-snug">{s.title}</p>
                <p className="mt-1 text-[14px] text-ink-2">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <HomeIndex />
    </>
  );
}
