"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ChevronDown, Clock, Eye, Plus, Search, Trash2 } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import Markdown from "@/components/ui/Markdown";
import { btn, DIFF_STYLES, LINES, Spinner } from "@/components/ui/primitives";
import ErrorPanel from "@/components/ui/ErrorPanel";
import { apiFetch } from "@/lib/api";
import { useModel } from "@/lib/model";
import ModelPicker from "@/components/ui/ModelPicker";
import CourseIcon from "@/components/ui/CourseIcon";
import { updateJSON, useMounted, useStored } from "@/lib/store";

const EMPTY = Object.freeze([]);
const DIFFS = ["any", "easy", "medium", "hard"];

function QuestionRow({ q, index, open, onToggle, onUpdate, onDelete }) {
  const [showAnswer, setShowAnswer] = useState(false);
  return (
    <li className="border-b border-rule">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="group flex w-full items-start gap-4 py-4 text-left"
      >
        <span className="font-mono text-[12px] text-ink-3 pt-1 w-6 shrink-0">{String(index).padStart(2, "0")}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[16px] font-medium leading-snug group-hover:text-signal">{q.title}</span>
          <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12px] text-ink-3">
            <span className={`rounded-[4px] px-1.5 py-px ${DIFF_STYLES[q.difficulty] || DIFF_STYLES.medium}`}>{q.difficulty}</span>
            {q.timeEstimate && (
              <span className="inline-flex items-center gap-1">
                <Clock size={12} aria-hidden="true" /> {q.timeEstimate}
              </span>
            )}
            {q.topic && <span>{q.topic}</span>}
            {q.practised && (
              <span className="inline-flex items-center gap-1 text-green">
                <Check size={12} aria-hidden="true" /> practised
              </span>
            )}
          </span>
        </span>
        <ChevronDown size={18} className={`mt-1 shrink-0 text-ink-3 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {open && (
        <div className="pb-6 pl-10">
          <Markdown>{q.question}</Markdown>

          {!showAnswer ? (
            <div className="mt-4 rounded-control border border-dashed border-rule-strong px-4 py-4">
              <p className="text-[14.5px] text-ink-2">Try answering out loud first — then compare.</p>
              <button type="button" onClick={() => setShowAnswer(true)} className={`${btn.secondary} mt-3 h-9`}>
                <Eye size={16} /> Show model answer
              </button>
            </div>
          ) : (
            <div className="mt-4 rounded-card border border-rule bg-paper px-5 py-4">
              <p className="label-mono mb-3">Model answer</p>
              <Markdown>{q.answer}</Markdown>
              {q.followUps?.length > 0 && (
                <>
                  <p className="label-mono mt-5 mb-2">Likely follow-ups</p>
                  <ul className="list-[square] pl-5 space-y-1 text-[14.5px] text-ink-2 marker:text-ink-3">
                    {q.followUps.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onUpdate({ practised: !q.practised })}
              className={q.practised ? btn.secondary : btn.ink}
            >
              {q.practised ? (
                <>
                  <Check size={16} className="text-green" /> Practised · undo
                </>
              ) : (
                "Mark as practised"
              )}
            </button>
            <button type="button" onClick={onDelete} className={btn.ghost}>
              <Trash2 size={15} /> Remove
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function QuestionsView({ category }) {
  const storageKey = `interview_${category.slug}`;
  const saved = useStored(storageKey, EMPTY);
  const mounted = useMounted();
  const { email, loading: authLoading } = useAuth();

  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("any");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState(null);
  const [state, setState] = useState({ loading: false, error: null });
  const [model] = useModel();

  const generate = async () => {
    setState({ loading: true, error: null });
    try {
      const data = await apiFetch("/api/questions", {
        method: "POST",
        timeoutMs: 75_000,
        body: {
          category: category.slug,
          model,
          topic: topic || undefined,
          difficulty: difficulty === "any" ? undefined : difficulty,
          count: 3,
          avoid: saved.map((q) => q.title),
        },
      });
      const stamp = Date.now();
      const fresh = data.questions.map((q, i) => ({ ...q, id: `${stamp}-${i}`, createdAt: new Date(stamp).toISOString() }));
      updateJSON(storageKey, EMPTY, (list) => [...fresh, ...list]);
      setOpenId(fresh[0]?.id || null);
      setState({ loading: false, error: null });
    } catch (err) {
      setState({ loading: false, error: { message: err.message, code: err.code } });
    }
  };

  const updateQuestion = (id, patch) =>
    updateJSON(storageKey, EMPTY, (list) => list.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  const deleteQuestion = (id) => updateJSON(storageKey, EMPTY, (list) => list.filter((q) => q.id !== id));

  const s = search.trim().toLowerCase();
  const visible = saved.filter(
    (q) =>
      (!topic || q.topic === topic || !q.topic) &&
      (difficulty === "any" || q.difficulty === difficulty) &&
      (!s || `${q.title} ${q.question}`.toLowerCase().includes(s))
  );
  const practised = saved.filter((q) => q.practised).length;

  return (
    <>
      <title>{`${category.title} interview questions · CareerGuide`}</title>
      <section className="border-b border-rule" style={{ background: `color-mix(in srgb, ${LINES[category.line].color} 9%, var(--paper))` }}>
        <div className="h-[5px]" style={{ background: LINES[category.line].color }} aria-hidden="true" />
        <div className="mx-auto max-w-[1600px] px-5 pt-8 pb-10">
          <Link href="/interview" className={`${btn.ghost} -ml-2.5`}>
            <ArrowLeft size={16} /> All categories
          </Link>
          <div className="mt-6 flex items-center gap-3">
            <span className="grid place-items-center size-10 rounded-[11px] text-white" style={{ background: LINES[category.line].color }}>
              <CourseIcon name={category.icon} size={20} />
            </span>
            <p className="label-mono">Interview prep</p>
          </div>
          <h1 className="title-display text-[38px] md:text-[52px] mt-2">{category.title}</h1>
          <p className="mt-3 max-w-2xl text-[16.5px] text-ink-2">{category.description}</p>
        </div>
      </section>

      <div className="mx-auto max-w-[1600px] px-5 py-8 grid gap-10 lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <p className="label-mono mb-2">Topic</p>
          <ul className="border-t border-rule">
            {["", ...category.topics].map((t) => (
              <li key={t || "all"}>
                <button
                  type="button"
                  onClick={() => setTopic(t)}
                  aria-pressed={topic === t}
                  className={`flex w-full items-center justify-between border-b border-rule py-2 text-left text-[14.5px] ${
                    topic === t ? "text-signal font-medium" : "text-ink-2 hover:text-ink"
                  }`}
                >
                  {t || "All topics"}
                  {topic === t && <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ul>

          <p className="label-mono mt-6 mb-2">Difficulty</p>
          <div className="grid grid-cols-4 rounded-control border border-rule-strong overflow-hidden" role="group" aria-label="Difficulty">
            {DIFFS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficulty(d)}
                aria-pressed={difficulty === d}
                className={`h-9 text-[13px] capitalize [&:not(:first-child)]:border-l border-rule-strong ${
                  difficulty === d ? "bg-ink text-on-ink" : "bg-card text-ink-2 hover:text-ink"
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="mt-6">
            {mounted && email && <ModelPicker compact className="mb-3" id="model-picker-questions" />}
            {authLoading || !mounted ? null : email ? (
              <button type="button" onClick={generate} disabled={state.loading} className={`${btn.primary} w-full`}>
                {state.loading ? <Spinner /> : <Plus size={16} />}
                {state.loading ? "Writing questions…" : `Generate 3 ${topic ? "on this topic" : "questions"}`}
              </button>
            ) : (
              <div className="rounded-control border border-rule bg-card p-4 text-[14px] text-ink-2">
                <Link href={`/login?next=/interview/${category.slug}`} className="text-signal underline underline-offset-4">
                  Sign in
                </Link>{" "}
                to generate new questions. Saved ones stay readable.
              </div>
            )}
            {state.error && (
              <div className="mt-3">
                <ErrorPanel
                  error={state.error}
                  title={state.error.code ? undefined : "Couldn't generate questions"}
                  onRetry={generate}
                  retrying={state.loading}
                  compact
                />
              </div>
            )}
          </div>
        </aside>

        <section aria-labelledby="q-h">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
            <div>
              <h2 id="q-h" className="title-display text-[26px]">Your question bank</h2>
              {mounted && (
                <p className="font-mono text-[12px] text-ink-3 mt-1">
                  {saved.length} saved · {practised} practised
                </p>
              )}
            </div>
            {saved.length > 3 && (
              <label className="relative w-full sm:w-64">
                <span className="sr-only">Search questions</span>
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden="true" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search questions"
                  className="h-9 w-full rounded-control border border-rule-strong bg-card pl-9 pr-3 text-[14px] placeholder:text-ink-3 outline-none focus:border-ink"
                />
              </label>
            )}
          </div>

          {state.loading && (
            <p className="flex items-center gap-2 border-t border-rule py-4 text-[14.5px] text-ink-2" aria-live="polite">
              <Spinner /> Writing 3 {difficulty !== "any" ? difficulty : ""} questions{topic ? ` on ${topic}` : ""}. Takes about 10 seconds.
            </p>
          )}

          {!mounted ? null : saved.length === 0 ? (
            <div className="border-y border-rule py-10">
              <p className="text-[16px] font-medium">Your bank is empty</p>
              <p className="mt-1 text-[14.5px] text-ink-2 max-w-md">
                Pick a topic and difficulty on the left, then generate. Questions are saved on this device so you can come
                back and practise them.
              </p>
            </div>
          ) : visible.length === 0 ? (
            <p className="border-y border-rule py-8 text-[14.5px] text-ink-2">
              No saved questions match these filters. Generate some, or switch to all topics.
            </p>
          ) : (
            <ol className="border-t border-rule">
              {visible.map((q, i) => (
                <QuestionRow
                  key={q.id}
                  q={q}
                  index={i + 1}
                  open={openId === q.id}
                  onToggle={() => setOpenId(openId === q.id ? null : q.id)}
                  onUpdate={(patch) => updateQuestion(q.id, patch)}
                  onDelete={() => deleteQuestion(q.id)}
                />
              ))}
            </ol>
          )}
        </section>
      </div>
    </>
  );
}
