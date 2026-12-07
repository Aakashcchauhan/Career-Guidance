import { clean, errorResponse, generate } from "@/lib/server/gemini";
import { getCategory } from "@/lib/interview";
import { unescapeModelText } from "@/lib/text";

const SCHEMA = {
  type: "object",
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          question: { type: "string", description: "The full question as an interviewer would ask it, with examples or constraints if relevant (markdown allowed)" },
          difficulty: { type: "string", enum: ["easy", "medium", "hard"] },
          timeEstimate: { type: "string", description: "e.g. '20 min'" },
          answer: { type: "string", description: "A model answer in markdown. Code in fenced blocks with a language tag." },
          followUps: { type: "array", items: { type: "string" } },
        },
        required: ["title", "question", "difficulty", "timeEstimate", "answer"],
      },
    },
  },
  required: ["questions"],
};

const DIFFS = ["easy", "medium", "hard"];

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const category = getCategory(clean(body.category, 40));
    if (!category) return Response.json({ error: "Unknown category." }, { status: 400 });

    const topic = clean(body.topic, 80);
    const useTopic = topic && category.topics.includes(topic) ? topic : null;
    const difficulty = DIFFS.includes(body.difficulty) ? body.difficulty : null;
    const count = Math.min(Math.max(Number(body.count) || 3, 1), 5);
    const avoid = (Array.isArray(body.avoid) ? body.avoid : []).map((t) => clean(t, 120)).slice(0, 40);

    const codeLang = category.slug === "dsa-cpp" ? "C++" : null;

    const prompt = `Write ${count} interview question${count > 1 ? "s" : ""} for the "${category.title}" category${
      useTopic ? `, all on the topic "${useTopic}"` : `, spread across these topics: ${category.topics.join(", ")}`
    }.
${difficulty ? `Every question should be ${difficulty} difficulty.` : "Mix the difficulties."}
${codeLang ? `Any code in answers must be ${codeLang}.` : ""}
${category.slug === "behavioral" ? "Answers should be a sample STAR-structured response plus what the interviewer is looking for." : ""}
Questions should be the kind real companies ask — specific, not trivia.
Answers: explain the approach first, then code if relevant, then complexity or trade-offs.
${avoid.length ? `Don't repeat these existing questions: ${avoid.join(" | ")}` : ""}`;

    const { data: raw, model } = await generate({
      model: body.model,
      detailed: true,
      system: "You are an experienced technical interviewer. You write realistic questions and correct, well-explained model answers.",
      prompt,
      schema: SCHEMA,
      temperature: 0.8,
      maxOutputTokens: 8192,
    });

    const questions = (Array.isArray(raw?.questions) ? raw.questions : [])
      .map((q) => ({
        title: clean(q?.title, 140),
        question: unescapeModelText(q?.question).slice(0, 3000),
        difficulty: DIFFS.includes(q?.difficulty) ? q.difficulty : "medium",
        timeEstimate: clean(q?.timeEstimate, 20),
        answer: unescapeModelText(q?.answer).slice(0, 12000),
        followUps: (Array.isArray(q?.followUps) ? q.followUps : []).map((f) => clean(f, 200)).slice(0, 4),
        topic: useTopic || null,
      }))
      .filter((q) => q.title && q.answer);

    if (!questions.length) return Response.json({ error: "The AI didn't return any questions. Try again." }, { status: 502 });
    return Response.json({ questions, model });
  } catch (err) {
    return errorResponse(err);
  }
}
