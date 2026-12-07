import { clean, errorResponse, generate } from "@/lib/server/gemini";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const course = clean(body.course, 120);
    const title = clean(body.module?.title, 120);
    const topics = (Array.isArray(body.module?.topics) ? body.module.topics : []).map((t) => clean(t, 80)).slice(0, 10);
    const difficulty = clean(body.module?.difficulty, 20);
    const duration = clean(body.module?.duration, 30);
    const topic = clean(body.topic, 120);

    if (!course || !title) return Response.json({ error: "Missing course or module." }, { status: 400 });

    const context = `Course: ${course}\nModule: ${title} (${difficulty || "any level"}, ${duration || "flexible"})\nModule topics: ${topics.join(", ")}`;

    const prompt = topic
      ? `${context}

Write study notes on the topic "${topic}" for this module. Use markdown with these sections (## headings):
## What it is — 2–3 sentences, plain language.
## Key ideas — 4–6 bullets.
## Example — a short, realistic example (code block if it's a programming topic).
## Common mistakes — 3 bullets.
## Practice — 2–3 small exercises.
Keep it under 450 words. No intro or outro sentences.`
      : `${context}

Write a module briefing in markdown with these sections (## headings):
## Overview — what this module is about and why it matters, 3–4 sentences.
## You'll be able to — 4–6 bullets of concrete skills.
## Key concepts — one bullet per module topic with a one-line explanation.
## How it's used at work — 2–3 bullets.
## Watch out for — 3 common difficulties and how to get past them.
## Where to go deeper — 3–4 well-known free resources (official docs, well-known books or courses). Only name resources you are confident exist; no made-up links.
Keep it under 550 words. No intro or outro sentences.`;

    const { data: markdown, model } = await generate({
      model: body.model,
      detailed: true,
      system: "You are a clear, practical tutor. You write tight, skimmable study notes in markdown.",
      prompt,
      temperature: 0.5,
    });

    return Response.json({ markdown, model });
  } catch (err) {
    return errorResponse(err);
  }
}
