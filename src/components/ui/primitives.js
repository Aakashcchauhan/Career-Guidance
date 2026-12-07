// Shared class strings + tiny presentational pieces. Server-safe (no hooks).

export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 h-10 px-4 rounded-control bg-signal text-white text-[14.5px] font-medium shadow-[0_6px_16px_-6px_var(--signal)] hover:bg-signal-hover transition-colors disabled:opacity-60 disabled:shadow-none disabled:cursor-wait",
  ink:
    "inline-flex items-center justify-center gap-2 h-10 px-4 rounded-control bg-ink text-on-ink text-[14.5px] font-medium hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-wait",
  secondary:
    "inline-flex items-center justify-center gap-2 h-10 px-4 rounded-control border border-rule bg-card text-ink text-[14.5px] font-medium shadow-card hover:border-rule-strong hover:shadow-lift transition-[box-shadow,border-color] disabled:opacity-60",
  ghost:
    "inline-flex items-center justify-center gap-1.5 h-9 px-2.5 rounded-control text-ink-2 text-[14px] hover:text-ink hover:bg-sunken transition-colors",
};

export const input =
  "h-11 w-full rounded-control border border-rule-strong bg-card px-3.5 text-[15px] text-ink placeholder:text-ink-3 outline-none focus:border-ink transition-colors";

export const LEVEL_STYLES = {
  Beginner: { text: "text-green", bg: "bg-green-soft", stroke: "var(--l-green)", label: "Green line" },
  Intermediate: { text: "text-ochre", bg: "bg-ochre-soft", stroke: "var(--l-amber)", label: "Ochre line" },
  Advanced: { text: "text-navy", bg: "bg-navy-soft", stroke: "var(--l-blue)", label: "Navy line" },
};

// Transit line colours, used for categories.
export const LINES = {
  red: { color: "var(--l-red)", ink: "var(--l-red)", soft: "var(--l-red-soft)", text: "text-red", bg: "bg-red", softBg: "bg-red-soft" },
  blue: { color: "var(--l-blue)", ink: "var(--l-blue)", soft: "var(--l-blue-soft)", text: "text-blue", bg: "bg-blue", softBg: "bg-blue-soft" },
  green: { color: "var(--l-green)", ink: "var(--l-green)", soft: "var(--l-green-soft)", text: "text-green", bg: "bg-green", softBg: "bg-green-soft" },
  amber: { color: "var(--l-amber)", ink: "var(--l-amber-ink)", soft: "var(--l-amber-soft)", text: "text-amber", bg: "bg-amber", softBg: "bg-amber-soft" },
  teal: { color: "var(--l-teal)", ink: "var(--l-teal)", soft: "var(--l-teal-soft)", text: "text-teal", bg: "bg-teal", softBg: "bg-teal-soft" },
  plum: { color: "var(--l-plum)", ink: "var(--l-plum)", soft: "var(--l-plum-soft)", text: "text-plum", bg: "bg-plum", softBg: "bg-plum-soft" },
};

/** Transit-style line badge: a rounded square with the line number. */
export function LineBadge({ line, children, size = 30 }) {
  const l = LINES[line] || LINES.blue;
  return (
    <span
      className="inline-grid place-items-center rounded-[8px] font-mono font-medium text-white shrink-0"
      style={{ background: l.color, width: size, height: size, fontSize: size * 0.42 }}
    >
      {children}
    </span>
  );
}

export const DIFF_STYLES = {
  easy: "text-green bg-green-soft",
  medium: "text-ochre bg-ochre-soft",
  hard: "text-danger bg-danger-soft",
};

export function Spinner({ size = 16, className = "" }) {
  return (
    <svg className={`animate-spin ${className}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" fill="none" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function PageHeader({ eyebrow, title, children, aside }) {
  return (
    <div className="border-b border-rule">
      <div className="mx-auto max-w-[1600px] px-5 pt-12 pb-10 md:pt-16 grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div className="max-w-2xl">
          {eyebrow && <p className="label-mono mb-3">{eyebrow}</p>}
          <h1 className="title-display text-[38px] md:text-[52px]">{title}</h1>
          {children && <div className="mt-4 text-[16.5px] text-ink-2 max-w-xl">{children}</div>}
        </div>
        {aside}
      </div>
    </div>
  );
}

export function Notice({ tone = "danger", children, action }) {
  const tones = {
    danger: "border-danger/30 bg-danger-soft text-danger",
    info: "border-rule bg-sunken text-ink-2",
  };
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 rounded-control border px-3.5 py-2.5 text-[14px] ${tones[tone]}`} role={tone === "danger" ? "alert" : undefined}>
      <span>{children}</span>
      {action}
    </div>
  );
}
