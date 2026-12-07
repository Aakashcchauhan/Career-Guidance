"use client";

import { ChevronDown, Cpu } from "lucide-react";
import { useModel, useModelList } from "@/lib/model";

/**
 * Gemini model dropdown. The choice is remembered on this device and used by
 * every AI request (roadmaps, notes, videos, interview questions).
 */
export default function ModelPicker({ className = "", compact = false, id = "model-picker" }) {
  const [model, setModel] = useModel();
  const models = useModelList();
  const known = models.some((m) => m.id === model);

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <label htmlFor={id} className={`inline-flex items-center gap-1.5 text-ink-3 ${compact ? "text-[12.5px]" : "text-[13.5px]"}`}>
        <Cpu size={compact ? 13 : 14} aria-hidden="true" />
        Model
      </label>
      <div className="relative">
        <select
          id={id}
          value={model}
          onChange={(e) => setModel(e.target.value)}
          className={`appearance-none rounded-control border border-rule-strong bg-card pl-2.5 pr-8 font-mono text-ink outline-none focus:border-ink ${
            compact ? "h-8 text-[12px]" : "h-9 text-[12.5px]"
          } max-w-[240px] truncate`}
        >
          <option value="auto">Auto (recommended)</option>
          {model !== "auto" && !known && <option value={model}>{model}</option>}
          {models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.id}
            </option>
          ))}
        </select>
        <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden="true" />
      </div>
    </div>
  );
}
