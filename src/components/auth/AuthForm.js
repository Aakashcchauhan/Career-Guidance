"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { authErrorMessage } from "@/lib/firebase";
import { btn, input, Notice, Spinner } from "@/components/ui/primitives";

function safeNext(value) {
  // Only allow same-site paths, never "//evil.com" or full URLs.
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

function GoogleMark() {
  return (
    <svg width="17" height="17" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export default function AuthForm({ mode }) {
  const isSignup = mode === "signup";
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) errs.email = "Enter a valid email address.";
    if (isSignup && password.length < 6) errs.password = "Use at least 6 characters.";
    if (!isSignup && !password) errs.password = "Enter your password.";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const run = async (kind, fn) => {
    setError("");
    setBusy(kind);
    try {
      await fn();
      router.replace(next);
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(null);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    run("email", () => (isSignup ? signUp(email.trim(), password) : signIn(email.trim(), password)));
  };

  const otherHref = `${isSignup ? "/login" : "/signup"}${params.get("next") ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <div className="w-full max-w-[380px]">
      <p className="label-mono">{isSignup ? "New here" : "Welcome back"}</p>
      <h1 className="title-display text-[36px] mt-2">{isSignup ? "Create your account" : "Sign in"}</h1>
      <p className="mt-2 text-[15px] text-ink-2">
        {isSignup ? "Track stations, keep streaks and build your question bank." : "Pick up your routes where you left off."}
      </p>

      <button
        type="button"
        onClick={() => run("google", signInWithGoogle)}
        disabled={Boolean(busy)}
        className={`${btn.secondary} mt-7 w-full h-11`}
      >
        {busy === "google" ? <Spinner /> : <GoogleMark />} Continue with Google
      </button>

      <div className="my-6 flex items-center gap-3 font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-3">
        <span className="h-px flex-1 bg-rule" /> or with email <span className="h-px flex-1 bg-rule" />
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-[14px] font-medium mb-1.5">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setFieldErrors((f) => ({ ...f, email: undefined }));
            }}
            placeholder="name@example.com"
            className={`${input} ${fieldErrors.email ? "border-danger" : ""}`}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "email-error" : undefined}
          />
          {fieldErrors.email && (
            <p id="email-error" className="mt-1.5 text-[13px] text-danger">
              {fieldErrors.email}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="password" className="block text-[14px] font-medium mb-1.5">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={show ? "text" : "password"}
              autoComplete={isSignup ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setFieldErrors((f) => ({ ...f, password: undefined }));
              }}
              placeholder={isSignup ? "At least 6 characters" : "Your password"}
              className={`${input} pr-11 ${fieldErrors.password ? "border-danger" : ""}`}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? "password-error" : undefined}
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 grid place-items-center size-8 rounded-control text-ink-3 hover:text-ink"
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {fieldErrors.password && (
            <p id="password-error" className="mt-1.5 text-[13px] text-danger">
              {fieldErrors.password}
            </p>
          )}
        </div>

        {error && <Notice>{error}</Notice>}

        <button type="submit" disabled={Boolean(busy)} className={`${btn.ink} w-full h-11`}>
          {busy === "email" && <Spinner />}
          {isSignup ? "Create account" : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-[14.5px] text-ink-2">
        {isSignup ? "Already have an account? " : "New to CareerGuide? "}
        <Link href={otherHref} className="text-signal underline underline-offset-4">
          {isSignup ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}
