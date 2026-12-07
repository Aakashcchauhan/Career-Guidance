"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight, Search, X } from "lucide-react";
import { CATALOG, courseFromKey, slugify } from "@/lib/catalog";
import { useRoadmaps } from "@/lib/progress";
import { IconTile } from "@/components/ui/CourseIcon";
import { btn, LineBadge, LINES } from "@/components/ui/primitives";

function CourseTile({ course, line }) {
  const l = LINES[line] || LINES.blue;
  return (
    <Link
      href={`/roadmap/${course.slug}`}
      className="group relative flex items-center gap-3.5 overflow-hidden rounded-card border border-rule bg-card px-4 py-4 shadow-card transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:shadow-lift hover:border-rule-strong"
    >
      <span
        className="absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full opacity-0 transition-opacity group-hover:opacity-100"
        style={{ background: l.color }}
        aria-hidden="true"
      />
      <IconTile name={course.icon} line={line} />
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-[15.5px] leading-snug truncate">{course.name}</span>
        <span className="block font-mono text-[12px] text-ink-3 truncate">{course.tag}</span>
      </span>
      <span
        className="grid place-items-center size-8 shrink-0 rounded-full text-ink-3 transition-colors group-hover:text-white"
        style={{ "--hover": l.color }}
        aria-hidden="true"
      >
        <span className="grid place-items-center size-8 rounded-full transition-colors group-hover:bg-[var(--hover)]">
          <ArrowRight size={16} strokeWidth={2} />
        </span>
      </span>
    </Link>
  );
}

function ContinueStrip() {
  const roadmaps = useRoadmaps();
  const entries = Object.entries(roadmaps)
    .filter(([, r]) => r?.modules?.length)
    .slice(-4)
    .reverse();
  if (!entries.length) return null;
  return (
    <div className="mx-auto max-w-[1600px] px-5 pt-10">
      <p className="label-mono mb-3">Your routes on this device</p>
      <div className="flex flex-wrap gap-2">
        {entries.map(([key, r]) => {
          const { slug, name } = courseFromKey(key, r.title);
          return (
            <Link
              key={key}
              href={`/roadmap/${r.slug || slug}`}
              className="inline-flex items-center gap-2 h-9 pl-3 pr-2.5 rounded-full border border-rule-strong bg-card text-[14px] hover:border-ink"
            >
              <span className="size-2 rounded-full bg-signal" aria-hidden="true" />
              {name}
              <span className="font-mono text-[12px] text-ink-3">{r.modules.length} stops</span>
              <ArrowUpRight size={14} className="text-ink-3" aria-hidden="true" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function HomeIndex() {
  const [query, setQuery] = useState("");
  const router = useRouter();
  const q = query.trim().toLowerCase();

  const sections = useMemo(() => {
    if (!q) return CATALOG;
    return CATALOG.map((s) => ({
      ...s,
      courses: s.courses.filter((c) => `${c.name} ${c.tag} ${s.title}`.toLowerCase().includes(q)),
    })).filter((s) => s.courses.length);
  }, [q]);

  const build = (e) => {
    e.preventDefault();
    const slug = slugify(query);
    if (slug) router.push(`/roadmap/${slug}`);
  };

  const matches = sections.reduce((n, s) => n + s.courses.length, 0);

  return (
    <>
      <div className="sticky top-14 z-30 mt-10 border-y border-rule bg-paper/90 backdrop-blur-sm">
        <form onSubmit={build} className="mx-auto max-w-[1600px] px-5 py-3 flex gap-2" role="search">
          <label className="relative flex-1">
            <span className="sr-only">Search courses or type any skill</span>
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden="true" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search the index, or type any skill — Kubernetes, SQL, UI design…"
              className="h-11 w-full rounded-control border border-rule-strong bg-card pl-10 pr-10 text-[15px] placeholder:text-ink-3 outline-none focus:border-ink"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 grid place-items-center size-7 rounded-control text-ink-3 hover:text-ink hover:bg-sunken"
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </label>
          <button type="submit" className={`${btn.primary} h-11 shrink-0`} disabled={!q}>
            <span className="hidden sm:inline">Build roadmap</span>
            <ArrowRight size={17} className="sm:hidden" aria-label="Build roadmap" />
          </button>
        </form>
      </div>

      {!q && <ContinueStrip />}

      <div id="lines" className="mx-auto max-w-[1600px] px-5 scroll-mt-32">
        {q && (
          <p className="pt-8 text-[14.5px] text-ink-2">
            {matches ? `${matches} course${matches === 1 ? "" : "s"} match “${query.trim()}”.` : `Nothing in the index matches “${query.trim()}”.`}{" "}
            <button type="button" onClick={build} className="text-signal underline underline-offset-4">
              Build a custom roadmap for “{query.trim()}”
            </button>
          </p>
        )}

        {sections.map((section) => {
          const index = CATALOG.findIndex((s) => s.id === section.id) + 1;
          const l = LINES[section.line] || LINES.blue;
          return (
            <section
              key={section.id}
              id={section.id}
              className="grid gap-6 py-12 border-b border-rule last:border-0 md:grid-cols-[270px_minmax(0,1fr)] md:gap-10"
              aria-labelledby={`h-${section.id}`}
            >
              <div className="md:sticky md:top-36 md:self-start">
                <div className="flex items-center gap-3">
                  <LineBadge line={section.line} size={34}>
                    L{index}
                  </LineBadge>
                  <span className="h-[5px] flex-1 rounded-full max-w-[120px]" style={{ background: l.color }} aria-hidden="true" />
                </div>
                <h2 id={`h-${section.id}`} className="title-display text-[30px] mt-4">
                  {section.title}
                </h2>
                <p className="mt-2 text-[14.5px] text-ink-2">{section.blurb}</p>
                <p className="mt-4 inline-flex items-center gap-2 rounded-full px-2.5 py-1 font-mono text-[12px]" style={{ background: l.soft, color: l.ink }}>
                  {section.courses.length} routes on this line
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 content-start">
                {section.courses.map((course) => (
                  <CourseTile key={course.slug} course={course} line={section.line} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
