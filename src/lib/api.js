"use client";

/**
 * fetch() for our /api routes that never hangs and always fails with a
 * readable message. The thrown Error carries `code` (from the server, or
 * "timeout" / "offline" / "server_error") so the UI can show a hint.
 */
export async function apiFetch(url, { method = "GET", body, timeoutMs = 60_000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
  } catch (err) {
    clearTimeout(timer);
    if (err?.name === "AbortError") {
      throw withCode(
        `No answer after ${Math.round(timeoutMs / 1000)} seconds. The AI or the server is too slow right now — try again.`,
        "timeout"
      );
    }
    throw withCode(
      typeof navigator !== "undefined" && navigator.onLine === false
        ? "You're offline. Check your internet connection and try again."
        : "Couldn't reach the server. Check your connection and try again.",
      "offline"
    );
  }
  clearTimeout(timer);

  const data = await res.json().catch(() => null);
  if (res.ok && data) return data;

  if (data?.error) throw withCode(data.error, data.code || "server_error");
  if (res.status === 504) {
    throw withCode("The server timed out while waiting for the AI. Try again in a moment.", "timeout");
  }
  throw withCode(`The server ran into a problem (error ${res.status}). Try again.`, "server_error");
}

function withCode(message, code) {
  const err = new Error(message);
  err.code = code;
  return err;
}

/** Short "what you can do" line for an error code. */
export function errorHint(code) {
  switch (code) {
    case "quota_daily":
    case "quota":
      return "This is a limit on the Gemini API key, not a bug. Wait for the quota to reset, or use a key with billing enabled.";
    case "rate_limit":
      return "Free Gemini keys allow only a few requests per minute. Wait a minute, then try again.";
    case "invalid_key":
    case "not_configured":
    case "permission":
    case "model_not_found":
      return "The site owner needs to fix the Gemini settings (GEMINI_API_KEY / GEMINI_MODEL) on the server.";
    case "timeout":
    case "unavailable":
      return "Gemini is slow or overloaded right now. Trying again usually works.";
    case "offline":
      return "Nothing was sent. Reconnect and try again.";
    case "blocked":
      return "Rephrase the topic and try again.";
    default:
      return "";
  }
}
