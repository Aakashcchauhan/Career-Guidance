"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, RefreshCw, Route } from "lucide-react";
import { resolveCourse } from "@/lib/catalog";
import { saveRoadmap, statsFor, useProgress, useRoadmaps } from "@/lib/progress";
import { useMounted } from "@/lib/store";
import { btn, LineBadge, LINES, Spinner } from "@/components/ui/primitives";
import ErrorPanel from "@/components/ui/ErrorPanel";
import { apiFetch } from "@/lib/api";
import { useModel } from "@/lib/model";
import ModelPicker from "@/components/ui/ModelPicker";
import { IconTile } from "@/components/ui/CourseIcon";
import TransitLine, { buildLevels } from "./TransitLine";
import StationBoard from "./StationBoard";

function totalWeeks(modules) {
  const n = modules.reduce((sum, m) => {
    const match = /(\d+(?:\.\d+)?)/.exec(m.duration || "");
    if (!match) return sum;
    const v = parseFloat(match[1]);
    return sum + (/month/i.test(m.duration) ? v * 4 : /day/i.test(m.duration) ? v / 7 : v);
  }, 0);
  return Math.round(n);
}

function LoadingRoute({ name, model }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="mx-auto max-w-[1600px] px-5 py-14" aria-busy="true" aria-live="polite">
      <p className="label-mono">Drawing the route</p>
      <h1 className="title-display text-[40px] md:text-[52px] mt-2">{name}</h1>
      <p className="mt-3 flex items-center gap-2 text-ink-2">
        <Spinner /> Planning stations, order and topics. This usually takes 10–20 seconds.
        <span className="font-mono text-[12px] text-ink-3">
          {seconds}s · {model === "auto" ? "auto model" : model}
        </span>
      </p>
      {seconds >= 25 && (
        <p className="mt-2 text-[14px] text-ochre">
          Taking longer than usual — Gemini may be busy. If nothing comes back in about a minute, you&apos;ll see what went wrong.
        </p>
      )}
      <ol className="mt-10 relative max-w-md">
        <span className="absolute left-[11px] top-3 bottom-3 w-[4px] bg-rule" aria-hidden="true" />
        {[70, 55, 80, 60, 45].map((w, i) => (
          <li key={i} className="relative flex items-center gap-4 py-3 animate-pulse" style={{ animationDelay: `${i * 120}ms` }}>
            <span className="relative z-10 size-[26px] rounded-full border-[4px] border-rule-strong bg-paper" />
            <span className="h-3.5 rounded bg-sunken" style={{ width: `${w}%` }} />
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function RoadmapView() {
  const params = useParams();
  const course = useMemo(() => resolveCourse(params.slug), [params.slug]);
  const mounted = useMounted();
  const roadmaps = useRoadmaps();
  const roadmap = roadmaps[course.key];
  const progress = useProgress();
  const [model] = useModel();

  const [request, setRequest] = useState({ key: null, loading: false, error: null });
  const [selection, setSelection] = useState({ key: null, moduleId: null, topic: null });
  const startedFor = useRef(null);
  const boardRef = useRef(null);

  const generate = useCallback(async () => {
    setRequest({ key: course.key, loading: true, error: null });
    try {
      const data = await apiFetch("/api/roadmap", { method: "POST", body: { course: course.name, model }, timeoutMs: 75_000 });
      if (!Array.isArray(data?.modules) || !data.modules.length) {
        throw Object.assign(new Error("The AI answered, but without any stations. Try again."), { code: "empty" });
      }
      saveRoadmap(course.key, { ...data, slug: course.slug, createdAt: new Date().toISOString() });
      setRequest({ key: course.key, loading: false, error: null });
      setSelection({ key: course.key, moduleId: null, topic: null });
    } catch (err) {
      setRequest({ key: course.key, loading: false, error: { message: err.message, code: err.code } });
    }
  }, [course, model]);

  // Build the roadmap the first time someone opens a course with no saved route.
  useEffect(() => {
    if (!mounted || roadmap || startedFor.current === course.key) return;
    startedFor.current = course.key;
    generate();
  }, [mounted, roadmap, course.key, generate]);

  const modules = useMemo(() => roadmap?.modules || [], [roadmap]);
  const ordered = useMemo(() => buildLevels(modules).flatMap((g) => g.modules), [modules]);
  const modulesById = useMemo(() => Object.fromEntries(modules.map((m) => [m.id, m])), [modules]);

  const isCompleted = (id) => progress.isCompleted(course.key, id);
  const firstOpen = ordered.find((m) => !isCompleted(m.id)) || ordered[0];
  const sel = selection.key === course.key ? selection : { moduleId: null, topic: null };
  const selected = modulesById[sel.moduleId] || firstOpen;
  const selectedNumber = selected ? ordered.indexOf(selected) + 1 : 0;

  const busy = request.key === course.key && request.loading;
  const error = request.key === course.key ? request.error : null;

  if (!mounted || (!roadmap && !error)) {
    return (
      <>
        <title>{`${course.name} roadmap · CareerGuide`}</title>
        <LoadingRoute name={course.name} model={model} />
      </>
    );
  }

  if (!roadmap) {
    return (
      <div className="mx-auto max-w-[1600px] px-5 py-14">
        <title>{`${course.name} roadmap · CareerGuide`}</title>
        <p className="label-mono">Roadmap</p>
        <h1 className="title-display text-[40px] mt-2">{course.name}</h1>
        <div className="mt-6 max-w-2xl space-y-3">
          <ErrorPanel error={error} onRetry={generate} retrying={busy} />
          <div className="rounded-card border border-rule bg-card px-4 py-3">
            <p className="text-[13.5px] text-ink-2 mb-2">Want to try a different Gemini model? Pick one, then press Try again.</p>
            <ModelPicker id="model-picker-error" />
          </div>
        </div>
        <Link href="/" className={`${btn.ghost} mt-6 -ml-2.5`}>
          <ArrowLeft size={16} /> Back to the course index
        </Link>
      </div>
    );
  }

  const stats = statsFor(progress.data[course.key], modules.length);
  const weeks = totalWeeks(modules);

  const selectModule = (m) => {
    setSelection({ key: course.key, moduleId: m.id, topic: null });
    progress.trackModuleView(course.key, m.id, m.title);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      boardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const selectTopic = (t) => {
    setSelection({ key: course.key, moduleId: selected.id, topic: t });
    if (t) progress.trackTopicView(course.key, selected.id, selected.title, t);
  };

  return (
    <>
      <title>{`${(roadmap.title || course.name).replace(/\s+roadmap$/i, "")} roadmap · CareerGuide`}</title>
      <section className="border-b border-rule" style={{ background: `color-mix(in srgb, ${(LINES[course.line] || LINES.blue).color} 9%, var(--paper))` }}>
        <div className="h-[5px]" style={{ background: (LINES[course.line] || LINES.blue).color }} aria-hidden="true" />
        <div className="mx-auto max-w-[1600px] px-5 pt-10 pb-8 md:pt-12">
          <div className="flex items-center gap-3">
            {course.icon ? (
              <IconTile name={course.icon} line={course.line} size={40} iconSize={20} />
            ) : (
              <LineBadge line={course.line} size={40}>
                <Route size={18} />
              </LineBadge>
            )}
            <p className="label-mono">
              {course.section} · {modules.length} stations{weeks ? ` · about ${weeks} weeks` : ""}
              {roadmap.model ? ` · made with ${roadmap.model}` : ""}
            </p>
          </div>
          <div className="mt-4 grid gap-6 md:grid-cols-[minmax(0,1fr)_320px] md:items-end">
            <div>
              <h1 className="title-display text-[38px] md:text-[52px]">{roadmap.title || course.name}</h1>
              {roadmap.description && <p className="mt-3 max-w-2xl text-[16.5px] text-ink-2">{roadmap.description}</p>}
            </div>
            <div className="md:justify-self-end w-full">
              {progress.signedIn ? (
                <>
                  <div className="flex items-baseline justify-between">
                    <span className="label-mono">Your progress</span>
                    <span className="font-mono text-[13px]">
                      {stats.completed}/{modules.length} done
                    </span>
                  </div>
                  <div className="mt-2 flex gap-[3px]" aria-hidden="true">
                    {ordered.map((m) => (
                      <span key={m.id} className={`h-2 flex-1 rounded-[2px] ${isCompleted(m.id) ? "bg-green" : "bg-rule"}`} />
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-[14px] text-ink-2">
                  <Link href={`/login?next=/roadmap/${course.slug}`} className="text-signal underline underline-offset-4">
                    Sign in
                  </Link>{" "}
                  to save which stations you&apos;ve finished.
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                <button type="button" onClick={generate} disabled={busy} className={`${btn.ghost} -ml-2.5`}>
                  {busy ? <Spinner size={14} /> : <RefreshCw size={14} />}
                  {busy ? "Redrawing the route…" : "Redraw this route"}
                </button>
                <ModelPicker compact id="model-picker-redraw" />
              </div>
            </div>
          </div>
          {error && (
            <div className="mt-4">
              <ErrorPanel error={error} title="Couldn't redraw this route" onRetry={generate} retrying={busy} compact />
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-[1600px] px-5 pt-8 grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.3fr)]">
        <div className="lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-2">
          <TransitLine modules={modules} selectedId={selected?.id} isCompleted={isCompleted} onSelect={selectModule} />
        </div>
        <div ref={boardRef} className="scroll-mt-20">
          {selected && (
            <StationBoard
              key={`${course.key}-${selected.id}`}
              courseTitle={roadmap.title || course.name}
              module={selected}
              number={selectedNumber}
              modulesById={modulesById}
              topic={sel.moduleId === selected.id ? sel.topic : null}
              onTopic={selectTopic}
              completed={isCompleted(selected.id)}
              onToggleComplete={() => progress.toggleModuleComplete(course.key, selected.id, selected.title)}
              signedIn={progress.signedIn}
              isTopicSeen={(t) => progress.isTopicSeen(course.key, selected.id, t)}
            />
          )}
        </div>
      </div>
    </>
  );
}
