"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Flame, Lock, Route } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { courseFromKey } from "@/lib/catalog";
import { activityGrid, statsFor, useProgress, useRoadmaps } from "@/lib/progress";
import { useMounted } from "@/lib/store";
import { btn, LINES, PageHeader } from "@/components/ui/primitives";

function overallStreak(grid) {
  let streak = 0;
  let i = grid.length - 1;
  if (grid[i]?.count === 0) i -= 1; // today not started yet still keeps the streak
  for (; i >= 0 && grid[i].count > 0; i -= 1) streak += 1;
  return streak;
}

const TICKETS = [
  { code: "T-01", name: "First stop", rule: "Open your first station", test: (s) => s.modules >= 1 },
  { code: "T-02", name: "Curious", rule: "Study 5 topics", test: (s) => s.topics >= 5 },
  { code: "T-03", name: "First station done", rule: "Complete a station", test: (s) => s.completed >= 1 },
  { code: "T-04", name: "Three in a row", rule: "Study 3 days running", test: (s) => s.streak >= 3 },
  { code: "T-05", name: "Week pass", rule: "Study 7 days running", test: (s) => s.streak >= 7 },
  { code: "T-06", name: "Two lines", rule: "Be on 3 routes at once", test: (s) => s.routes >= 3 },
  { code: "T-07", name: "Deep reader", rule: "Study 20 topics", test: (s) => s.topics >= 20 },
  { code: "T-08", name: "End of the line", rule: "Finish a whole route", test: (s) => s.finished >= 1 },
];

function Stat({ value, label, note, line, icon: Icon }) {
  const l = LINES[line];
  return (
    <div className="rounded-card border border-rule bg-card p-5 shadow-card">
      <div className="flex items-center justify-between">
        <p className="label-mono">{label}</p>
        <span className="grid place-items-center size-9 rounded-[10px]" style={{ background: l.soft, color: l.ink }}>
          <Icon size={18} strokeWidth={2} aria-hidden="true" />
        </span>
      </div>
      <p className="title-display mt-3 text-[46px] leading-none">{value}</p>
      {note && <p className="text-[13px] text-ink-3 mt-2">{note}</p>}
    </div>
  );
}

function ActivityGrid({ grid }) {
  // Pad the start so the first column begins on a Sunday.
  const pad = grid[0]?.weekday || 0;
  const cells = [...Array(pad).fill(null), ...grid];
  const max = Math.max(1, ...grid.map((d) => d.count));
  const level = (c) => (c === 0 ? 0 : c / max < 0.34 ? 1 : c / max < 0.67 ? 2 : 3);
  const shades = ["bg-sunken", "bg-green/35", "bg-green/65", "bg-green"];
  const active = grid.filter((d) => d.count > 0).length;

  return (
    <div>
      <div className="overflow-x-auto pb-1">
        <div className="grid grid-flow-col grid-rows-7 gap-[4px] w-max" role="img" aria-label={`Activity over the last 12 weeks: ${active} active days`}>
          {cells.map((d, i) =>
            d ? (
              <span
                key={d.date}
                title={`${d.date}: ${d.count} ${d.count === 1 ? "item" : "items"}`}
                className={`size-[15px] rounded-[3px] ${shades[level(d.count)]}`}
              />
            ) : (
              <span key={`pad-${i}`} className="size-[15px]" />
            )
          )}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between font-mono text-[12px] text-ink-3">
        <span>{active} active days in 12 weeks</span>
        <span className="flex items-center gap-1.5">
          Less
          {shades.map((s) => (
            <span key={s} className={`size-[11px] rounded-[2px] ${s}`} />
          ))}
          More
        </span>
      </div>
    </div>
  );
}

function SignedOut() {
  return (
    <>
      <PageHeader eyebrow="Progress" title="Your progress lives here">
        Sign in and every station you open, topic you study and station you finish gets tracked — with streaks, a
        12-week activity map and tickets to collect.
      </PageHeader>
      <div className="mx-auto max-w-[1600px] px-5 py-10 flex flex-wrap gap-3">
        <Link href="/login?next=/dashboard" className={btn.ink}>
          Sign in
        </Link>
        <Link href="/signup?next=/dashboard" className={btn.secondary}>
          Create an account
        </Link>
      </div>
    </>
  );
}

export default function Dashboard() {
  const mounted = useMounted();
  const { email, loading } = useAuth();
  const progress = useProgress();
  const roadmaps = useRoadmaps();

  if (!mounted || loading) {
    return (
      <div className="mx-auto max-w-[1600px] px-5 py-16 animate-pulse" aria-busy="true">
        <div className="h-3 w-32 rounded bg-sunken" />
        <div className="mt-4 h-12 w-1/2 rounded bg-sunken" />
      </div>
    );
  }
  if (!email) return <SignedOut />;

  const courses = Object.entries(progress.data)
    .map(([key, data]) => {
      const r = roadmaps[key];
      const total = r?.modules?.length || 0;
      const meta = courseFromKey(key, r?.title);
      return { key, ...meta, slug: r?.slug || meta.slug, roadmap: r, stats: statsFor(data, total) };
    })
    .sort((a, b) => String(b.stats.lastActive).localeCompare(String(a.stats.lastActive)));

  const grid = activityGrid(progress.data, 84);
  const totals = courses.reduce(
    (t, c) => ({
      modules: t.modules + c.stats.modulesViewed,
      topics: t.topics + c.stats.topicsViewed,
      completed: t.completed + c.stats.completed,
      finished: t.finished + (c.stats.totalModules > 0 && c.stats.completed >= c.stats.totalModules ? 1 : 0),
    }),
    { modules: 0, topics: 0, completed: 0, finished: 0 }
  );
  const streak = overallStreak(grid);
  const summary = { ...totals, streak, routes: courses.length };

  return (
    <>
      <PageHeader eyebrow={`Progress · ${email}`} title="Your progress" />

      <div className="mx-auto max-w-[1600px] px-5">
        <div className="grid grid-cols-2 gap-3 pt-8 md:grid-cols-4">
          <Stat value={totals.completed} label="Stations done" line="green" icon={CheckCircle2} />
          <Stat value={totals.topics} label="Topics studied" line="blue" icon={BookOpen} />
          <Stat value={streak} label="Day streak" line="amber" icon={Flame} note={streak ? "Keep it going today" : "Study a topic to start one"} />
          <Stat value={courses.length} label="Routes in progress" line="plum" icon={Route} />
        </div>

        <div className="grid gap-12 py-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <section aria-labelledby="routes-h">
            <div className="flex items-baseline justify-between mb-4">
              <h2 id="routes-h" className="title-display text-[26px]">Your routes</h2>
              <Link href="/" className="text-[14px] text-ink-2 hover:text-ink">Find another →</Link>
            </div>
            {courses.length === 0 ? (
              <div className="border-y border-rule py-8">
                <p className="text-[15.5px]">You haven&apos;t started a route yet.</p>
                <p className="text-[14.5px] text-ink-2 mt-1">Open any course and click a station — it&apos;ll show up here.</p>
                <Link href="/" className={`${btn.primary} mt-5`}>
                  Browse courses <ArrowRight size={16} />
                </Link>
              </div>
            ) : (
              <ul className="border-t border-rule">
                {courses.map((c) => {
                  const modules = c.roadmap?.modules || [];
                  const done = c.stats.completed;
                  return (
                    <li key={c.key} className="border-b border-rule py-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="font-medium text-[16.5px] leading-snug">{c.name}</p>
                          <p className="font-mono text-[12px] text-ink-3 mt-0.5">
                            {modules.length ? `${done}/${modules.length} stations` : "route not on this device"} · {c.stats.topicsViewed} topics ·{" "}
                            {c.stats.streak ? `${c.stats.streak}-day streak` : `last active ${c.stats.lastActive || "—"}`}
                          </p>
                        </div>
                        <Link href={`/roadmap/${c.slug}`} className={`${btn.secondary} h-9 shrink-0`}>
                          Continue
                        </Link>
                      </div>
                      {modules.length > 0 && (
                        <div className="mt-3 flex gap-[3px]" aria-label={`${c.stats.percent}% complete`}>
                          {modules.map((m) => (
                            <span
                              key={m.id}
                              title={m.title}
                              className={`h-2 flex-1 rounded-[2px] ${
                                progress.isCompleted(c.key, m.id)
                                  ? "bg-green"
                                  : progress.data[c.key]?.modulesViewed?.[`module_${m.id}`]
                                    ? "bg-green/30"
                                    : "bg-rule"
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <div className="space-y-12">
            <section aria-labelledby="activity-h">
              <h2 id="activity-h" className="title-display text-[26px] mb-4">Last 12 weeks</h2>
              <ActivityGrid grid={grid} />
            </section>

            <section aria-labelledby="tickets-h">
              <h2 id="tickets-h" className="title-display text-[26px] mb-1">Tickets</h2>
              <p className="text-[14px] text-ink-2 mb-4">
                {TICKETS.filter((t) => t.test(summary)).length} of {TICKETS.length} collected
              </p>
              <ul className="grid grid-cols-2 gap-2.5">
                {TICKETS.map((t) => {
                  const got = t.test(summary);
                  return (
                    <li
                      key={t.code}
                      className={`relative rounded-control border border-l-[3px] [border-left-style:dashed] px-3 py-2.5 ${
                        got ? "border-rule-strong border-l-signal bg-card" : "border-rule border-l-rule-strong text-ink-3"
                      }`}
                    >
                      <p className="font-mono text-[11px] flex items-center justify-between">
                        {t.code}
                        {!got && <Lock size={11} aria-label="Locked" />}
                      </p>
                      <p className={`text-[14.5px] font-medium leading-snug ${got ? "text-ink" : ""}`}>{t.name}</p>
                      <p className="text-[12.5px]">{t.rule}</p>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
