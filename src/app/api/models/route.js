// Lists the Gemini text models this server's key can use, for the model picker.

let cached = null; // { at, models }
const TTL = 60 * 60 * 1000;

// Skip models that can't write text answers for us.
const SKIP = /(tts|image|embedding|aqa|robotics|computer-use|live|audio|transcribe|native|banana|veo|imagen|learnlm)/i;

export async function GET() {
  if (cached && Date.now() - cached.at < TTL) return Response.json({ models: cached.models });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return Response.json({ models: [], error: "GEMINI_API_KEY is missing.", code: "not_configured" }, { status: 503 });

  try {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", {
      headers: { "x-goog-api-key": key },
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return Response.json({ models: [], error: "Couldn't list Gemini models for this key.", code: "invalid_key" }, { status: 502 });
    }
    const models = (data.models || [])
      .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
      .map((m) => ({ id: String(m.name).replace(/^models\//, ""), label: m.displayName || m.name }))
      .filter((m) => m.id.startsWith("gemini-") && !SKIP.test(m.id))
      .sort((a, b) => b.id.localeCompare(a.id, undefined, { numeric: true }));
    cached = { at: Date.now(), models };
    return Response.json({ models });
  } catch {
    return Response.json({ models: [], error: "Couldn't reach Gemini to list models.", code: "network" }, { status: 502 });
  }
}
