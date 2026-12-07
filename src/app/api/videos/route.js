import { AIError, clean, errorResponse, generate } from "@/lib/server/gemini";

// Gemini (with Google Search) picks the lectures; YouTube's public oEmbed
// endpoint (no API key) confirms each video really exists before we show it.

const cache = new Map(); // query -> { at, videos }
const TTL = 6 * 60 * 60 * 1000;

const ID_RE = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/;

function videoId(url) {
  const m = ID_RE.exec(String(url || ""));
  return m ? m[1] : null;
}

async function oembed(id) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5000);
  try {
    const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`;
    const res = await fetch(url, { signal: ctrl.signal, cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return { title: data.title, channel: data.author_name };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

const STOP = new Set(["the", "a", "an", "and", "or", "for", "to", "in", "of", "on", "with", "how", "what", "is", "tutorial", "video", "full", "course", "beginners", "learn"]);
const words = (t) =>
  String(t || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((w) => w.length > 1 && !STOP.has(w));

/** Models sometimes invent an id that belongs to an unrelated video, so the real
 *  video must match what Gemini described (channel, or most of the title). */
function matches(meta, title, channel) {
  const ch = channel.toLowerCase().replace(/[^a-z0-9]/g, "");
  const realCh = String(meta.channel || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (ch && realCh && (ch.includes(realCh) || realCh.includes(ch))) return true;
  const want = words(title);
  if (!want.length) return false;
  const have = new Set(words(meta.title));
  return want.filter((w) => have.has(w)).length / want.length >= 0.6;
}

function searchUrl(text) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(text)}`;
}

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const q = clean(params.get("q"), 160);
  const model = params.get("model") || "auto";
  if (!q) return Response.json({ error: "Missing search query." }, { status: 400 });

  const cacheKey = `${model}|${q.toLowerCase()}`;
  const hit = cache.get(cacheKey);
  if (hit && Date.now() - hit.at < TTL) return Response.json({ videos: hit.videos });

  try {
    const ask = (search) =>
      generate({
        system: search
          ? "You recommend YouTube lectures to learners. Only recommend videos you found with Google Search, and copy their URLs exactly."
          : "You recommend YouTube lectures to learners. Only recommend real videos you are confident exist.",
        prompt: `Find the 5 best YouTube videos (lectures or tutorials, not Shorts) for learning: "${q}".
Prefer well-known educators and official channels, clear explanations, and recent videos when the topic changes fast.

Reply with only a JSON object, no other text:
{"videos":[{"url":"https://www.youtube.com/watch?v=...","title":"...","channel":"...","why":"one short sentence on why it's worth watching"}]}`,
        search,
        model,
        json: true,
        temperature: 0.3,
      });

    let raw;
    try {
      raw = await ask(true);
    } catch (err) {
      // Search quota used up or unsupported: fall back to plain suggestions.
      // Unverifiable links are filtered by oEmbed below.
      const searchOnly = ["quota", "quota_daily", "rate_limit", "permission", "model_not_found", "bad_request"];
      if (!(err instanceof AIError) || !searchOnly.includes(err.code)) throw err;
      raw = await ask(false);
    }

    const picks = (Array.isArray(raw?.videos) ? raw.videos : Array.isArray(raw) ? raw : []).slice(0, 8);

    const checked = await Promise.all(
      picks.map(async (p) => {
        const title = clean(p?.title, 160);
        const channel = clean(p?.channel, 80);
        const why = clean(p?.why, 200);
        const id = videoId(p?.url);
        const found = id ? await oembed(id) : null;
        const meta = found && matches(found, title, channel) ? found : null;
        if (meta) {
          return {
            id,
            title: meta.title || title,
            channel: meta.channel || channel,
            why,
            thumbnail: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
            verified: true,
          };
        }
        // Not a real/available video: keep Gemini's suggestion as a YouTube search.
        if (!title) return null;
        return { id: null, title, channel, why, searchUrl: searchUrl(`${title} ${channel}`.trim()), verified: false };
      })
    );

    const seen = new Set();
    const videos = checked
      .filter(Boolean)
      .filter((v) => {
        const k = v.id || v.title.toLowerCase();
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .sort((a, b) => Number(b.verified) - Number(a.verified))
      .slice(0, 6);

    if (!videos.length) {
      videos.push({ id: null, title: `Search YouTube for “${q}”`, channel: "", why: "", searchUrl: searchUrl(q), verified: false });
    }

    cache.set(cacheKey, { at: Date.now(), videos });
    return Response.json({ videos });
  } catch (err) {
    return errorResponse(err);
  }
}
