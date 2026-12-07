"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Trash2 } from "lucide-react";
import { courseFromKey, slugify } from "@/lib/catalog";
import { removeRoadmap, statsFor, useProgress, useRoadmaps } from "@/lib/progress";
import { btn, input } from "@/components/ui/primitives";
import ModelPicker from "@/components/ui/ModelPicker";
import { useMounted } from "@/lib/store";

const IDEAS = ["SQL for analysts", "Kubernetes", "UI/UX design", "Android with Kotlin", "Data structures", "Prompt engineering"];

export default function RoadmapIndex() {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const roadmaps = useRoadmaps();
  const progress = useProgress();
  const mounted = useMounted();

  const go = (text) => {
    const slug = slugify(text);
    if (!slug) {
      setError("Type a skill or course name first.");
      return;
    }
    router.push(`/roadmap/${slug}`);
  };

  const saved = Object.entries(roadmaps).filter(([, r]) => r?.modules?.length).reverse();

  return (
    <div className="mx-auto max-w-[1600px] px-5 py-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            go(value);
          }}
          noValidate
        >
          <label htmlFor="skill" className="label-mono block mb-2">
            What do you want to learn?
          </label>
          <div className="flex gap-2">
            <input
              id="skill"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setError("");
              }}
              placeholder="Machine learning with Python"
              className={input}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "skill-error" : undefined}
            />
            <button type="submit" className={`${btn.primary} h-11 shrink-0`}>
              Build route <ArrowRight size={16} />
            </button>
          </div>
          {error && (
            <p id="skill-error" className="mt-2 text-[13.5px] text-danger">
              {error}
            </p>
          )}
          <ModelPicker className="mt-3" id="model-picker-build" />
        </form>
        <p className="label-mono mt-8 mb-3">Or try one of these</p>
        <div className="flex flex-wrap gap-2">
          {IDEAS.map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => go(idea)}
              className="h-9 px-3 rounded-full border border-rule-strong bg-card text-[14px] hover:border-ink"
            >
              {idea}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="label-mono mb-3">Saved on this device</p>
        {!mounted ? null : saved.length === 0 ? (
          <p className="text-[15px] text-ink-2 border-y border-rule py-6">
            No routes yet. The first one you build will show up here.
          </p>
        ) : (
          <ul className="border-t border-rule">
            {saved.map(([key, r]) => {
              const { slug, name } = courseFromKey(key, r.title);
              const s = statsFor(progress.data[key], r.modules.length);
              return (
                <li key={key} className="flex items-center gap-3 border-b border-rule py-3.5">
                  <Link href={`/roadmap/${r.slug || slug}`} className="group min-w-0 flex-1">
                    <span className="block font-medium text-[15.5px] truncate group-hover:text-signal">{name}</span>
                    <span className="block font-mono text-[12px] text-ink-3">
                      {r.modules.length} stations
                      {progress.signedIn ? ` · ${s.completed} done` : ""}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Remove the ${name} route from this device? Your progress stays.`)) removeRoadmap(key);
                    }}
                    className={btn.ghost}
                    aria-label={`Remove ${name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
