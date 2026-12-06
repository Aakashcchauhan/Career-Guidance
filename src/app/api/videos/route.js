import { clean } from "@/lib/server/gemini";

const decode = (s) =>
  String(s || "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

export async function GET(request) {
  const q = clean(new URL(request.url).searchParams.get("q"), 160);
  if (!q) return Response.json({ error: "Missing search query." }, { status: 400 });

  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return Response.json({ error: "Video search isn't configured (YOUTUBE_API_KEY is missing).", videos: [] }, { status: 503 });

  const url = new URL("https://www.googleapis.com/youtube/v3/search");
  url.search = new URLSearchParams({
    part: "snippet",
    maxResults: "12",
    q: `${q} tutorial`,
    type: "video",
    videoDuration: "medium",
    relevanceLanguage: "en",
    safeSearch: "strict",
    key,
  }).toString();

  try {
    const res = await fetch(url, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok || data.error) {
      console.error("[youtube]", res.status, data?.error?.message);
      return Response.json({ error: "Couldn't load videos right now.", videos: [] }, { status: 502 });
    }
    const videos = (data.items || [])
      .filter((v) => v?.id?.videoId && !/#shorts?\b/i.test(v.snippet?.title || ""))
      .slice(0, 6)
      .map((v) => ({
        id: v.id.videoId,
        title: decode(v.snippet.title),
        channel: decode(v.snippet.channelTitle),
        thumbnail: v.snippet.thumbnails?.medium?.url || v.snippet.thumbnails?.default?.url,
        published: v.snippet.publishedAt,
      }));
    return Response.json({ videos });
  } catch (err) {
    console.error("[youtube]", err);
    return Response.json({ error: "Couldn't load videos right now.", videos: [] }, { status: 502 });
  }
}
