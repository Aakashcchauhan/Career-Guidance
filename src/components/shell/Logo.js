import Link from "next/link";

export function LogoMark({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 19 L12 12 L19 5" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <circle cx="5" cy="19" r="3.2" fill="var(--card)" stroke="var(--ink)" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="3.2" fill="var(--card)" stroke="var(--ink)" strokeWidth="2.2" />
      <circle cx="19" cy="5" r="3.6" fill="var(--signal)" />
    </svg>
  );
}

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 shrink-0" aria-label="CareerGuide home">
      <LogoMark />
      <span className="font-display text-[19px] font-semibold tracking-tight">CareerGuide</span>
    </Link>
  );
}
