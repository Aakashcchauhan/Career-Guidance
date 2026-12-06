import "server-only";
import { GoogleGenAI } from "@google/genai";

const MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";

let client = null;
function getClient() {
  if (!process.env.GEMINI_API_KEY) return null;
  // v1beta: preview models and responseJsonSchema are only served there.
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, apiVersion: "v1beta" });
  return client;
}

export class AIError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

/**
 * Call Gemini. With `schema`, the model is asked for JSON matching it and the
 * parsed object is returned; otherwise the plain text is returned.
 */
export async function generate({ prompt, system, schema, temperature = 0.7, maxOutputTokens = 4096 }) {
  const ai = getClient();
  if (!ai) throw new AIError("The AI service isn't configured (GEMINI_API_KEY is missing).", 503);

  let response;
  try {
    response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        systemInstruction: system,
        temperature,
        maxOutputTokens,
        ...(schema ? { responseMimeType: "application/json", responseJsonSchema: schema } : {}),
      },
    });
  } catch (err) {
    const status = err?.status || 502;
    console.error("[gemini]", status, err?.message);
    if (status === 429) throw new AIError("The AI service is busy right now. Try again in a minute.", 429);
    if (status === 401 || status === 403) throw new AIError("The AI key was rejected. Check GEMINI_API_KEY.", 502);
    throw new AIError("The AI service didn't respond. Try again.", 502);
  }

  const text = response?.text || "";
  if (!text) throw new AIError("The AI returned an empty answer. Try again.");
  if (!schema) return text;

  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        // fall through
      }
    }
    throw new AIError("The AI answer couldn't be read. Try again.");
  }
}

export function clean(value, max = 200) {
  return String(value ?? "")
    .replace(/[\u0000-\u001f]/g, " ")
    .trim()
    .slice(0, max);
}

export function errorResponse(err) {
  const status = err instanceof AIError ? err.status : 500;
  const message = err instanceof AIError ? err.message : "Something went wrong. Try again.";
  if (!(err instanceof AIError)) console.error(err);
  return Response.json({ error: message }, { status });
}
