import "server-only";
import { GoogleGenAI } from "@google/genai";

// "auto" tries these in order and moves on when one is busy, slow or missing.
// GEMINI_MODEL (if set) goes first.
const AUTO_CHAIN = [
  ...(process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL] : []),
  "gemini-2.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3-flash-preview",
].filter((m, i, a) => a.indexOf(m) === i);

/** Accept "auto" or a plausible Gemini model id from the client; anything else means auto. */
export function pickModel(value) {
  const v = String(value || "").trim().replace(/^models\//, "");
  return /^gemini-[a-z0-9.\-]{1,60}$/.test(v) ? v : "auto";
}

// Errors worth retrying on another model (not key or input problems).
const RETRY_ON = new Set(["unavailable", "timeout", "model_not_found", "rate_limit", "quota", "quota_daily", "permission", "empty", "bad_format"]);
// Google Search grounding has a free quota on fewer models; keep it separate.
export const SEARCH_MODEL = process.env.GEMINI_SEARCH_MODEL || "gemini-2.5-flash-lite";

let client = null;
function getClient() {
  if (!process.env.GEMINI_API_KEY) return null;
  // v1beta: preview models and responseJsonSchema are only served there.
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, apiVersion: "v1beta" });
  return client;
}

export class AIError extends Error {
  /** `code` tells the UI what kind of failure this was (shown as a hint). */
  constructor(message, status = 502, code = "ai_error") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const TIMEOUT_MS = 50_000;

/** Turn a Gemini SDK error into a message a learner can act on. */
function explain(err) {
  const status = Number(err?.status) || 0;
  const raw = String(err?.message || "");
  if (err?.name === "TimeoutError") {
    const secs = Math.round((err.after || TIMEOUT_MS) / 1000);
    return new AIError(`The AI took too long to answer (over ${secs} seconds). Try again in a moment.`, 504, "timeout");
  }
  if (status === 429 || /RESOURCE_EXHAUSTED/.test(raw)) {
    if (/PerDay|per day|daily/i.test(raw)) {
      return new AIError(
        "Today's Gemini API limit is used up (free-tier daily quota). It resets in about 24 hours, or add billing in Google AI Studio.",
        429,
        "quota_daily"
      );
    }
    if (/PerMinute|per minute/i.test(raw)) {
      return new AIError("Too many AI requests in the last minute (rate limit). Wait about a minute and try again.", 429, "rate_limit");
    }
    return new AIError(
      "The Gemini API quota or credits for this key are used up. Wait for the limit to reset or check billing in Google AI Studio.",
      429,
      "quota"
    );
  }
  if (/API key not valid|API_KEY_INVALID|API key expired/i.test(raw) || status === 401) {
    return new AIError("The Gemini API key is invalid or expired. Update GEMINI_API_KEY.", 502, "invalid_key");
  }
  if (status === 403 || /PERMISSION_DENIED/.test(raw)) {
    return new AIError("This Gemini API key isn't allowed to use the model (permission denied).", 502, "permission");
  }
  if (status === 404 || /NOT_FOUND/.test(raw)) {
    return new AIError("This Gemini model isn't available for your key.", 502, "model_not_found");
  }
  if (status === 503 || status === 500 || /UNAVAILABLE|overloaded/i.test(raw)) {
    return new AIError("Gemini is overloaded or down right now. Try again in a few minutes.", 503, "unavailable");
  }
  if (status === 400) {
    return new AIError("The AI couldn't process this request. Try a shorter or different topic.", 400, "bad_request");
  }
  return new AIError("Couldn't reach the AI service. Try again.", 502, "network");
}

/**
 * Call Gemini. With `schema`, the model is asked for JSON matching it and the
 * parsed object is returned; otherwise the plain text is returned.
 * With `search`, Gemini can use Google Search; structured output isn't
 * available together with tools, so `json: true` parses JSON from the text.
 */
export async function generate({
  prompt,
  system,
  schema,
  json = false,
  search = false,
  model,
  detailed = false,
  temperature = 0.7,
  maxOutputTokens = 4096,
}) {
  const ai = getClient();
  if (!ai) throw new AIError("The AI service isn't configured (GEMINI_API_KEY is missing).", 503, "not_configured");

  const requested = pickModel(model);
  const chain = search ? [requested === "auto" ? SEARCH_MODEL : requested] : requested === "auto" ? AUTO_CHAIN : [requested];
  const perTry = chain.length > 1 ? 20_000 : TIMEOUT_MS;

  let lastError;
  for (const id of chain) {
    try {
      const data = await callOnce(ai, id, { prompt, system, schema, json, search, temperature, maxOutputTokens }, perTry);
      return detailed ? { data, model: id } : data;
    } catch (err) {
      lastError = err instanceof AIError ? err : explain(err);
      if (chain.length === 1 || !RETRY_ON.has(lastError.code)) break;
      console.warn(`[gemini] ${id} failed (${lastError.code}), trying the next model`);
    }
  }
  if (chain.length === 1 && requested !== "auto") {
    lastError.message = `${requested}: ${lastError.message} You can pick another model or choose Auto.`;
  }
  throw lastError;
}

async function callOnce(ai, model, { prompt, system, schema, json, search, temperature, maxOutputTokens }, timeoutMs) {
  let response;
  try {
    const call = ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: system,
        temperature,
        maxOutputTokens,
        ...(search ? { tools: [{ googleSearch: {} }] } : {}),
        ...(schema && !search ? { responseMimeType: "application/json", responseJsonSchema: schema } : {}),
      },
    });
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => {
        const e = new Error("timeout");
        e.name = "TimeoutError";
        e.after = timeoutMs;
        reject(e);
      }, timeoutMs);
    });
    try {
      response = await Promise.race([call, timeout]);
    } finally {
      clearTimeout(timer);
    }
  } catch (err) {
    console.error("[gemini]", model, err?.status, err?.name, String(err?.message).slice(0, 300));
    throw explain(err);
  }

  const text = response?.text || "";
  if (!text) {
    const reason = response?.candidates?.[0]?.finishReason;
    if (reason === "SAFETY" || reason === "PROHIBITED_CONTENT" || response?.promptFeedback?.blockReason) {
      throw new AIError("The AI declined this topic for safety reasons. Try rephrasing it.", 422, "blocked");
    }
    throw new AIError("The AI returned an empty answer. Try again.", 502, "empty");
  }
  if (!schema && !json) return text;

  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/) || text.match(/\[[\s\S]*\]/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        // fall through
      }
    }
    throw new AIError("The AI's answer came back in a broken format. Try again.", 502, "bad_format");
  }
}

export function clean(value, max = 200) {
  return String(value ?? "")
    .replace(/[\u0000-\u001f]/g, " ")
    .trim()
    .slice(0, max);
}

export function errorResponse(err) {
  if (err instanceof AIError) return Response.json({ error: err.message, code: err.code }, { status: err.status });
  console.error(err);
  return Response.json({ error: "Something went wrong on the server. Try again.", code: "server_error" }, { status: 500 });
}
