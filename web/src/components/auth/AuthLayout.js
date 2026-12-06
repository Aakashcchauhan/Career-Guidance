import { Suspense } from "react";
import AuthForm from "./AuthForm";

const STOPS = [
  { label: "You are here", done: true },
  { label: "Fundamentals", done: true },
  { label: "Projects" },
  { label: "Interview ready" },
];

export default function AuthLayout({ mode }) {
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-10 md:py-16 grid gap-12 md:grid-cols-2 md:items-center">
      <div className="hidden md:block border-r border-rule pr-12">
        <p className="title-display text-[44px] leading-[1.08]">
          Every career is a route.
          <br />
          <span className="text-ink-3">Yours is just unmapped.</span>
        </p>
        <ol className="relative mt-12 space-y-5" aria-hidden="true">
          <span className="absolute left-[10px] top-2 bottom-2 w-[4px] bg-rule-strong" />
          <span className="absolute left-[10px] top-2 h-[calc(33%+4px)] w-[4px] bg-green" />
          {STOPS.map((s, i) => (
            <li key={s.label} className="relative flex items-center gap-4">
              <span
                className={`relative z-10 size-[24px] rounded-full border-[4px] ${
                  i === 0 ? "border-signal bg-signal" : s.done ? "border-green bg-paper" : "border-rule-strong bg-paper"
                }`}
              />
              <span className={`text-[15px] ${s.done ? "text-ink" : "text-ink-3"}`}>{s.label}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex justify-center md:justify-start md:pl-4">
        <Suspense fallback={<div className="w-full max-w-[380px] h-[460px]" />}>
          <AuthForm mode={mode} />
        </Suspense>
      </div>
    </div>
  );
}
