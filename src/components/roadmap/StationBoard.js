"use client";

import { useEffect, useRef, useState } from "react";
import { Check, CircleDot, ExternalLink, Play, RotateCcw, X } from "lucide-react";
import Markdown from "@/components/ui/Markdown";
import { btn, LEVEL_STYLES, Notice, Spinner } from "@/components/ui/primitives";

// Results survive navigation within the session.
const notesCache = new Map();
const videoCache = new Map();

async function postJSON(url, body) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Try again.");
  return data;
}

function useRemote(cacheKey, cache, loader) {
  const [state, setState] = useState({});
  const cached = cache.get(cacheKey);

  useEffect(() => {
    if (!cacheKey || cache.has(cacheKey)) return undefined;
    let cancelled = false;
    loader()
      .then((value) => {
        cache.set(cacheKey, value);
        if (!cancelled) setState({ key: cacheKey, value });
      })
      .catch((err) => {
        if (!cancelled) setState({ key: cacheKey, error: err.message });
      });
    return () => {
      cancelled = true;
    };
    // loader is recreated every render; cacheKey captures what it depends on
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey, state.retry]);

  const value = cached ?? (state.key === cacheKey ? state.value : undefined);
  const error = !cached && state.key === cacheKey ? state.error : null;
  const retry = () => setState((s) => ({ retry: (s.retry || 0) + 1 }));
  return { value, error, loading: !value && !error, retry };
}

function Notes({ courseTitle, module, topic }) {
  const key = `${courseTitle}|${module.id}|${module.title}|${topic || ""}`;
  const { value, error, loading, retry } = useRemote(key, notesCache, () =>
    postJSON("/api/notes", { course: courseTitle, module, topic }).then((d) => d.markdown)
  );

  if (error) {
    return (
      <Notice action={<button type="button" onClick={retry} className="underline underline-offset-4">Try again</button>}>
        {error}
      </Notice>
    );
  }
  if (loading) {
    return (
      <div aria-busy="true" aria-live="polite">
        <p className="flex items-center gap-2 text-[14px] text-ink-3 mb-5">
          <Spinner /> Writing notes on {topic || module.title}…
        </p>
        <div className="space-y-3 animate-pulse">
          {[92, 100, 84, 60, 96, 72].map((w, i) => (
            <div key={i} className="h-3.5 rounded bg-sunken" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    );
  }
  return <Markdown>{value}</Markdown>;
}

function VideoDialog({ video, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (video && el && !el.open) el.showModal();
    return () => el?.open && el.close();
  }, [video]);
  if (!video) return null;
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(960px,calc(100vw-32px))] rounded-card border border-rule bg-card p-0 text-ink backdrop:bg-black/60"
    >
      <div className="flex items-start justify-between gap-4 px-4 py-3 border-b border-rule">
        <div className="min-w-0">
          <p className="font-medium leading-snug line-clamp-1">{video.title}</p>
          <p className="font-mono text-[12px] text-ink-3">{video.channel}</p>
        </div>
        <button type="button" onClick={onClose} className={btn.ghost} aria-label="Close video">
          <X size={18} />
        </button>
      </div>
      <div className="relative aspect-video bg-black">
        <iframe
          className="absolute inset-0 size-full"
          src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
      <div className="px-4 py-3 flex justify-end">
        <a
          href={`https://www.youtube.com/watch?v=${video.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className={btn.ghost}
        >
          Open on YouTube <ExternalLink size={15} />
        </a>
      </div>
    </dialog>
  );
}

function Videos({ query }) {
  const [playing, setPlaying] = useState(null);
  const { value, error, loading, retry } = useRemote(query, videoCache, async () => {
    const res = await fetch(`/api/videos?q=${encodeURIComponent(query)}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Couldn't load videos right now.");
    return data.videos || [];
  });

  if (error) {
    return (
      <Notice action={<button type="button" onClick={retry} className="underline underline-offset-4">Try again</button>}>
        {error}
      </Notice>
    );
  }
  if (loading) {
    return (
      <ul className="space-y-3 animate-pulse" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <li key={i} className="flex gap-3">
            <div className="w-[132px] aspect-video rounded-control bg-sunken" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-3.5 w-11/12 rounded bg-sunken" />
              <div className="h-3 w-1/2 rounded bg-sunken" />
            </div>
          </li>
        ))}
      </ul>
    );
  }
  if (!value.length) return <p className="text-[14.5px] text-ink-2">No videos found for this one. Try a single topic instead.</p>;

  return (
    <>
      <p className="mb-1 label-mono">Suggested by Gemini · links open YouTube</p>
      <ul className="divide-y divide-rule">
        {value.map((v) => {
          const inner = (
            <>
              <span className="relative grid w-[132px] shrink-0 place-items-center overflow-hidden rounded-control bg-night aspect-video">
                {v.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={v.thumbnail} alt="" className="size-full object-cover" loading="lazy" />
                ) : (
                  <span className="px-2 text-center font-mono text-[11px] leading-tight text-white/70 line-clamp-2">{v.channel || "YouTube"}</span>
                )}
                <span className="absolute inset-0 grid place-items-center bg-black/0 group-hover:bg-black/35 transition-colors">
                  <Play size={22} className="text-white opacity-0 group-hover:opacity-100 transition-opacity" fill="currentColor" />
                </span>
              </span>
              <span className="min-w-0">
                <span className="block text-[14.5px] font-medium leading-snug line-clamp-2 group-hover:text-signal">{v.title}</span>
                <span className="mt-1 flex items-center gap-1.5 font-mono text-[12px] text-ink-3">
                  {v.channel}
                  {!v.id && (
                    <span className="inline-flex items-center gap-0.5">
                      · opens on YouTube <ExternalLink size={11} aria-hidden="true" />
                    </span>
                  )}
                </span>
                {v.why && <span className="mt-1 block text-[13px] leading-snug text-ink-2 line-clamp-2">{v.why}</span>}
              </span>
            </>
          );
          return (
            <li key={v.id || v.title}>
              {v.id ? (
                <button type="button" onClick={() => setPlaying(v)} className="group flex w-full gap-3.5 py-3 text-left">
                  {inner}
                </button>
              ) : (
                <a href={v.searchUrl} target="_blank" rel="noopener noreferrer" className="group flex w-full gap-3.5 py-3 text-left">
                  {inner}
                </a>
              )}
            </li>
          );
        })}
      </ul>
      <VideoDialog video={playing} onClose={() => setPlaying(null)} />
    </>
  );
}

export default function StationBoard({
  courseTitle,
  module,
  number,
  modulesById,
  topic,
  onTopic,
  completed,
  onToggleComplete,
  signedIn,
  isTopicSeen,
}) {
  const [tab, setTab] = useState("notes");
  const style = LEVEL_STYLES[module.difficulty] || LEVEL_STYLES.Intermediate;
  const prereqs = (module.prerequisites || []).map((id) => modulesById[id]).filter(Boolean);
  const videoQuery = `${courseTitle} ${topic || module.title}`;

  return (
    <article className="rounded-card border border-rule bg-card shadow-card" aria-labelledby="station-title">
      <header className="p-5 md:p-6 border-b border-rule">
        <p className="font-mono text-[12px] tracking-[0.06em] uppercase text-ink-3">
          Station {String(number).padStart(2, "0")} · <span className={style.text}>{module.difficulty}</span> · {module.duration}
        </p>
        <h2 id="station-title" className="title-display text-[28px] mt-1.5">
          {module.title}
        </h2>
        {module.description && <p className="mt-2 text-[15px] text-ink-2">{module.description}</p>}
        {prereqs.length > 0 && (
          <p className="mt-3 text-[13.5px] text-ink-3">
            Comes after: {prereqs.map((p) => p.title).join(", ")}
          </p>
        )}
      </header>

      <div className="p-5 md:p-6 border-b border-rule">
        <div className="flex items-center justify-between mb-2">
          <p className="label-mono">Topics at this stop</p>
          {topic && (
            <button type="button" onClick={() => onTopic(null)} className="text-[13px] text-ink-2 hover:text-ink inline-flex items-center gap-1">
              <RotateCcw size={13} /> Station overview
            </button>
          )}
        </div>
        <ul className="divide-y divide-rule border-y border-rule">
          {module.topics.map((t) => {
            const active = topic === t;
            const seen = isTopicSeen(t);
            return (
              <li key={t}>
                <button
                  type="button"
                  onClick={() => onTopic(t)}
                  aria-pressed={active}
                  className={`flex w-full items-center gap-3 py-2.5 px-1 text-left text-[15px] transition-colors ${
                    active ? "text-signal font-medium" : "hover:text-signal"
                  }`}
                >
                  {seen ? (
                    <Check size={16} className="shrink-0 text-green" aria-label="Viewed" />
                  ) : (
                    <CircleDot size={16} className="shrink-0 text-ink-3" aria-hidden="true" />
                  )}
                  <span className="flex-1">{t}</span>
                  {active && <span className="font-mono text-[11.5px] text-ink-3">reading</span>}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {signedIn ? (
            <button type="button" onClick={onToggleComplete} className={completed ? btn.secondary : btn.ink}>
              {completed ? (
                <>
                  <Check size={16} className="text-green" /> Station complete · undo
                </>
              ) : (
                "Mark station complete"
              )}
            </button>
          ) : (
            <p className="text-[14px] text-ink-2">
              <a href="/login" className="text-signal underline underline-offset-4">Sign in</a> to tick off stations and track your progress.
            </p>
          )}
        </div>
      </div>

      <div>
        <div className="flex gap-1 px-5 md:px-6 border-b border-rule" role="tablist" aria-label="Station content">
          {[
            ["notes", topic ? `Notes · ${topic}` : "Station notes"],
            ["videos", "Videos"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`relative py-3 px-2 text-[14.5px] max-w-[70%] truncate ${tab === id ? "text-ink font-medium" : "text-ink-2 hover:text-ink"}`}
            >
              {label}
              {tab === id && <span className="absolute left-2 right-2 bottom-[-1px] h-[2px] bg-signal" />}
            </button>
          ))}
        </div>
        <div className="p-5 md:p-6" role="tabpanel">
          {tab === "notes" ? (
            <Notes courseTitle={courseTitle} module={module} topic={topic} />
          ) : (
            <Videos query={videoQuery} />
          )}
        </div>
      </div>
    </article>
  );
}
