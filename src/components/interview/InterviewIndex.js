"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { INTERVIEW_CATEGORIES } from "@/lib/interview";
import CourseIcon from "@/components/ui/CourseIcon";
import { LINES } from "@/components/ui/primitives";
import { useStored } from "@/lib/store";

const EMPTY = Object.freeze([]);

function SavedCount({ slug }) {
  const saved = useStored(`interview_${slug}`, EMPTY);
  if (!saved.length) return <span>No questions yet</span>;
  const practised = saved.filter((q) => q.practised).length;
  return (
    <span>
      {saved.length} saved · {practised} practised
    </span>
  );
}

export default function InterviewIndex() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const list = INTERVIEW_CATEGORIES.filter(
    (c) => !q || `${c.title} ${c.summary} ${c.topics.join(" ")}`.toLowerCase().includes(q)
  );

  return (
    <div className="mx-auto max-w-[1600px] px-5 py-10">
      <label className="relative block max-w-md mb-8">
        <span className="sr-only">Filter categories</span>
        <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden="true" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by topic — hooks, sharding, STAR…"
          className="h-11 w-full rounded-control border border-rule-strong bg-card pl-10 pr-3 text-[15px] placeholder:text-ink-3 outline-none focus:border-ink"
        />
      </label>

      {list.length === 0 ? (
        <p className="text-ink-2 border-y border-rule py-8">No category covers “{query.trim()}”. Try a broader word.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((c, i) => (
            <li key={c.slug}>
              <Link
                href={`/interview/${c.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-card border border-rule bg-card shadow-card transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lift"
              >
                <span className="relative flex h-[118px] items-end justify-between overflow-hidden px-5 pb-4" style={{ background: LINES[c.line].color }}>
                  {/* track motif */}
                  <svg className="absolute inset-0 size-full" viewBox="0 0 300 118" preserveAspectRatio="none" aria-hidden="true">
                    <path d={`M-10 ${40 + (i % 3) * 14} H${120 + i * 12} L${160 + i * 12} ${80 - (i % 2) * 20} H320`} fill="none" stroke="rgb(255 255 255 / 0.22)" strokeWidth="6" />
                    <circle cx={120 + i * 12} cy={40 + (i % 3) * 14} r="5" fill="none" stroke="rgb(255 255 255 / 0.35)" strokeWidth="3" />
                  </svg>
                  <span className="relative grid place-items-center size-12 rounded-[12px] bg-white/95 shadow-[0_6px_16px_-6px_rgb(0_0_0/0.35)]" style={{ color: LINES[c.line].color }}>
                    <CourseIcon name={c.icon} size={24} />
                  </span>
                  <span className="relative font-mono text-[12px] font-medium text-white/90">LINE {String(i + 1).padStart(2, "0")}</span>
                </span>
                <span className="flex flex-1 flex-col p-5">
                  <span className="title-display text-[24px]">{c.title}</span>
                  <span className="mt-1.5 text-[14.5px] text-ink-2">{c.summary}</span>
                  <span className="mt-4 flex flex-wrap gap-1.5">
                    {c.topics.slice(0, 5).map((t) => (
                      <span key={t} className="rounded-full px-2 py-0.5 text-[12px] font-medium" style={{ background: LINES[c.line].soft, color: LINES[c.line].ink }}>
                        {t}
                      </span>
                    ))}
                    {c.topics.length > 5 && (
                      <span className="px-1 py-0.5 font-mono text-[11.5px] text-ink-3">+{c.topics.length - 5}</span>
                    )}
                  </span>
                  <span className="mt-auto pt-5" />
                  <span className="flex items-center justify-between border-t border-rule pt-3 font-mono text-[12px] text-ink-3">
                    <SavedCount slug={c.slug} />
                    <span className="inline-flex items-center gap-1 text-[13px] font-sans font-medium text-ink group-hover:text-signal">
                      Practise <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
