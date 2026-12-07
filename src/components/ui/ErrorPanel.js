"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { errorHint } from "@/lib/api";
import { Spinner } from "./primitives";

const TITLES = {
  quota_daily: "Daily AI limit reached",
  quota: "AI quota used up",
  rate_limit: "Too many requests",
  timeout: "The AI took too long",
  unavailable: "Gemini is overloaded",
  offline: "No connection",
  invalid_key: "AI key problem",
  not_configured: "AI not set up",
  permission: "AI key problem",
  model_not_found: "AI model problem",
  blocked: "Topic was blocked",
};

/** A clear failure message: what happened, why, and a retry button. */
export default function ErrorPanel({ error, title, onRetry, retrying = false, compact = false }) {
  if (!error) return null;
  const message = typeof error === "string" ? error : error.message;
  const code = typeof error === "string" ? null : error.code;
  const hint = errorHint(code);
  const heading = title || TITLES[code] || "Something went wrong";

  return (
    <div
      role="alert"
      className={`rounded-card border border-danger/30 bg-danger-soft ${compact ? "px-4 py-3" : "px-5 py-4"}`}
    >
      <div className="flex gap-3">
        <AlertTriangle size={compact ? 17 : 19} className="mt-0.5 shrink-0 text-danger" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className={`font-medium text-danger ${compact ? "text-[14.5px]" : "text-[16px]"}`}>{heading}</p>
          <p className="mt-0.5 text-[14px] text-ink">{message}</p>
          {hint && <p className="mt-1 text-[13px] text-ink-2">{hint}</p>}
          {code && <p className="mt-1 font-mono text-[11px] text-ink-3">code: {code}</p>}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              disabled={retrying}
              className="mt-3 inline-flex h-9 items-center gap-2 rounded-control border border-rule-strong bg-card px-3 text-[14px] font-medium hover:border-ink-3 disabled:opacity-60"
            >
              {retrying ? <Spinner size={14} /> : <RefreshCw size={14} />}
              {retrying ? "Trying again…" : "Try again"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
