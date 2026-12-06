"use client";

import { Check } from "lucide-react";
import { LEVEL_STYLES } from "@/components/ui/primitives";

/** Group modules into "levels" using their prerequisites (same idea as the old SVG graph). */
export function buildLevels(modules) {
  const level = {};
  const byId = Object.fromEntries(modules.map((m) => [m.id, m]));
  let changed = true;
  let guard = 0;
  while (changed && guard < 50) {
    changed = false;
    guard += 1;
    modules.forEach((m) => {
      if (level[m.id] !== undefined) return;
      const pre = (m.prerequisites || []).filter((p) => byId[p]);
      if (!pre.length) {
        level[m.id] = 0;
        changed = true;
      } else if (pre.every((p) => level[p] !== undefined)) {
        level[m.id] = Math.max(...pre.map((p) => level[p])) + 1;
        changed = true;
      }
    });
  }
  // Anything left (cycles) goes after everything else.
  const max = Math.max(0, ...Object.values(level));
  modules.forEach((m) => {
    if (level[m.id] === undefined) level[m.id] = max + 1;
  });
  const groups = [];
  modules
    .slice()
    .sort((a, b) => level[a.id] - level[b.id] || a.id - b.id)
    .forEach((m) => {
      const l = level[m.id];
      if (!groups.length || groups[groups.length - 1].level !== l) groups.push({ level: l, modules: [] });
      groups[groups.length - 1].modules.push(m);
    });
  return groups;
}

const CENTER = 26; // px from a station row's top to its dot centre
const LABEL_H = 24;

function Station({ module, index, selected, completed, onSelect, segmentTo }) {
  const style = LEVEL_STYLES[module.difficulty] || LEVEL_STYLES.Intermediate;
  return (
    <li className="relative">
      {segmentTo != null && (
        <span
          className="absolute left-[15px] w-[4px]"
          style={{
            top: CENTER,
            height: segmentTo,
            background: style.stroke,
          }}
          aria-hidden="true"
        />
      )}
      <button
        type="button"
        onClick={() => onSelect(module)}
        aria-current={selected ? "step" : undefined}
        className={`relative flex w-full items-start gap-4 rounded-control py-2.5 pl-1 pr-3 text-left transition-colors ${
          selected ? "bg-card shadow-card ring-1 ring-rule" : "hover:bg-sunken"
        }`}
      >
        <span className="relative z-10 mt-[3px] grid place-items-center size-[26px] shrink-0">
          {selected && <span className="absolute -inset-[5px] rounded-full border-2 border-signal" aria-hidden="true" />}
          <span
            className="grid place-items-center size-[24px] rounded-full border-[4px]"
            style={{ borderColor: style.stroke, background: completed ? style.stroke : "var(--card)" }}
            aria-hidden="true"
          >
            {completed && <Check size={12} strokeWidth={3.5} className="text-card" />}
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <span className="font-mono text-[12px] text-ink-3">{String(index).padStart(2, "0")}</span>
            <span className="font-medium text-[15.5px] leading-snug">{module.title}</span>
          </span>
          <span className="mt-0.5 block font-mono text-[12px] text-ink-3">
            <span className={style.text}>{module.difficulty}</span> · {module.duration} · {module.topics.length} topics
            {completed && <span className="text-green"> · done</span>}
          </span>
        </span>
      </button>
    </li>
  );
}

export default function TransitLine({ modules, selectedId, isCompleted, onSelect }) {
  const groups = buildLevels(modules);

  // Flatten to rows so every station can draw its own track segment down to the next one.
  const rows = [];
  groups.forEach((g) => {
    if (g.modules.length > 1) rows.push({ type: "label", key: `l${g.level}` });
    g.modules.forEach((m) => rows.push({ type: "station", key: m.id, module: m }));
  });
  const stations = rows.filter((r) => r.type === "station");

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-x-4 gap-y-1">
        {Object.entries(LEVEL_STYLES).map(([level, s]) => (
          <span key={level} className="inline-flex items-center gap-1.5 font-mono text-[12px] text-ink-3">
            <span className="h-[4px] w-4 rounded-full" style={{ background: s.stroke }} aria-hidden="true" />
            {level}
          </span>
        ))}
      </div>

      <ol className="relative">
        {rows.map((row, i) => {
          if (row.type === "label") {
            return (
              <li
                key={row.key}
                className="relative z-10 ml-[46px] flex items-end font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-3"
                style={{ height: LABEL_H }}
              >
                Interchange · any order
              </li>
            );
          }
          const n = stations.indexOf(row) + 1;
          const next = rows.slice(i + 1).find((r) => r.type === "station");
          const labelBetween = rows[i + 1]?.type === "label";
          return (
            <Station
              key={row.key}
              module={row.module}
              index={n}
              selected={selectedId === row.module.id}
              completed={isCompleted(row.module.id)}
              onSelect={onSelect}
              segmentTo={next ? `calc(100% + ${labelBetween ? LABEL_H : 0}px)` : null}
            />
          );
        })}
      </ol>
    </div>
  );
}
