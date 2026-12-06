"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, Moon, Sun, X, LayoutDashboard } from "lucide-react";
import Logo from "./Logo";
import { useAuth } from "@/components/providers/AuthProvider";
import { useTheme } from "@/lib/theme";

export const NAV = [
  { href: "/", label: "Courses", match: (p) => p === "/" },
  { href: "/roadmap", label: "Roadmaps", match: (p) => p.startsWith("/roadmap") },
  { href: "/dashboard", label: "Progress", match: (p) => p.startsWith("/dashboard") },
  { href: "/interview", label: "Interview prep", match: (p) => p.startsWith("/interview") },
];

function NavLinks({ onNavigate, vertical = false }) {
  const pathname = usePathname() || "/";
  return (
    <nav className={vertical ? "flex flex-col" : "hidden lg:flex items-stretch gap-1 h-full"} aria-label="Main">
      {NAV.map((item) => {
        const active = item.match(pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={
              vertical
                ? `px-1 py-3 border-b border-rule text-[17px] ${active ? "text-signal font-medium" : "text-ink"}`
                : `relative flex items-center whitespace-nowrap px-3 text-[14.5px] transition-colors ${
                    active ? "text-ink font-medium" : "text-ink-2 hover:text-ink"
                  }`
            }
          >
            {item.label}
            {!vertical && active && <span className="absolute left-3 right-3 bottom-0 h-[2px] bg-signal" />}
          </Link>
        );
      })}
    </nav>
  );
}

function NavFallback({ vertical }) {
  return (
    <nav className={vertical ? "flex flex-col" : "hidden lg:flex items-stretch gap-1 h-full"} aria-label="Main">
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={vertical ? "px-1 py-3 border-b border-rule text-[17px]" : "flex items-center whitespace-nowrap px-3 text-[14.5px] text-ink-2"}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

function ThemeButton() {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      className="grid place-items-center size-9 rounded-control text-ink-2 hover:text-ink hover:bg-sunken transition-colors"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
    >
      {dark ? <Sun size={18} strokeWidth={1.75} /> : <Moon size={18} strokeWidth={1.75} />}
    </button>
  );
}

function AccountMenu() {
  const { email, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (loading) return <div className="w-[150px]" aria-hidden="true" />;

  if (!email) {
    return (
      <div className="flex items-center gap-1.5">
        <Link href="/login" className="hidden sm:inline-flex h-9 items-center whitespace-nowrap px-3 text-[14px] text-ink-2 hover:text-ink">
          Sign in
        </Link>
        <Link
          href="/signup"
          className="inline-flex h-9 items-center whitespace-nowrap px-3.5 rounded-control bg-ink text-on-ink text-[14px] font-medium hover:opacity-90"
        >
          <span className="sm:hidden">Sign up</span>
          <span className="hidden sm:inline">Create account</span>
        </Link>
      </div>
    );
  }

  const initial = email.charAt(0).toUpperCase();
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="grid place-items-center size-9 rounded-full border border-rule-strong bg-card font-mono text-[13px] font-medium hover:border-ink-3"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
      >
        {initial}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 rounded-card border border-rule bg-card shadow-[0_8px_24px_rgba(0,0,0,0.08)] py-1.5 z-50"
        >
          <div className="px-3.5 py-2 border-b border-rule mb-1">
            <p className="label-mono">Signed in as</p>
            <p className="text-[14px] truncate">{email}</p>
          </div>
          <Link
            href="/dashboard"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3.5 py-2 text-[14px] hover:bg-sunken"
          >
            <LayoutDashboard size={16} strokeWidth={1.75} /> Your progress
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={async () => {
              setOpen(false);
              await logout();
              router.push("/");
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[14px] text-danger hover:bg-sunken"
          >
            <LogOut size={16} strokeWidth={1.75} /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export default function TopBar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-saturate-150 border-b border-rule">
      <div className="mx-auto max-w-[1200px] h-14 px-5 flex items-stretch gap-6">
        <div className="flex items-center">
          <Logo />
        </div>
        <Suspense fallback={<NavFallback />}>
          <NavLinks />
        </Suspense>
        <div className="ml-auto flex items-center gap-1.5">
          <ThemeButton />
          <AccountMenu />
          <button
            type="button"
            className="lg:hidden grid place-items-center size-9 rounded-control hover:bg-sunken"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <div className="lg:hidden border-t border-rule bg-paper px-5 pb-4">
          <Suspense fallback={<NavFallback vertical />}>
            <NavLinks vertical onNavigate={() => setMobileOpen(false)} />
          </Suspense>
        </div>
      )}
    </header>
  );
}
