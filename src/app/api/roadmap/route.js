import { clean, errorResponse, generate } from "@/lib/server/gemini";

const SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string", description: "Full course title" },
    description: { type: "string", description: "One sentence on what the learner will be able to do" },
    modules: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "integer" },
          title: { type: "string" },
          description: { type: "string" },
          topics: { type: "array", items: { type: "string" } },
          duration: { type: "string", description: "e.g. '2 weeks'" },
          difficulty: { type: "string", enum: ["Beginner", "Intermediate", "Advanced"] },
          prerequisites: { type: "array", items: { type: "integer" } },
        },
        required: ["id", "title", "description", "topics", "duration", "difficulty", "prerequisites"],
      },
    },
  },
  required: ["title", "description", "modules"],
};

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

function normalise(raw) {
  const modules = (Array.isArray(raw?.modules) ? raw.modules : [])
    .slice(0, 16)
    .map((m, i) => ({
      id: Number.isFinite(Number(m?.id)) ? Number(m.id) : i + 1,
      title: clean(m?.title, 90) || `Module ${i + 1}`,
      description: clean(m?.description, 400),
      topics: (Array.isArray(m?.topics) ? m.topics : []).map((t) => clean(t, 80)).filter(Boolean).slice(0, 10),
      duration: clean(m?.duration, 30) || "1 week",
      difficulty: LEVELS.includes(m?.difficulty) ? m.difficulty : "Intermediate",
      prerequisites: Array.isArray(m?.prerequisites) ? m.prerequisites.map(Number).filter(Number.isFinite) : [],
    }));
  const ids = new Set(modules.map((m) => m.id));
  modules.forEach((m) => {
    m.prerequisites = m.prerequisites.filter((p) => ids.has(p) && p !== m.id);
  });
  return {
    title: clean(raw?.title, 120),
    description: clean(raw?.description, 300),
    modules,
  };
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const course = clean(body.course, 80);
    if (course.length < 1) return Response.json({ error: "Enter a course or skill name." }, { status: 400 });

    const { data: raw, model } = await generate({
      model: body.model,
      detailed: true,
      system:
        "You are a senior engineer and teacher who designs practical, honest learning roadmaps. Keep titles short and concrete.",
      prompt: `Design a learning roadmap for "${course}", from complete beginner to job-ready.

Rules:
- 6 to 10 modules in a sensible order. Module ids start at 1.
- Each module: a short title (max 6 words), a one-sentence description, 3 to 6 concrete topics, a realistic duration like "2 weeks", and a difficulty of Beginner, Intermediate or Advanced.
- prerequisites lists the ids of modules that must come first (empty for the first module). Keep the path mostly linear; branch only where it really helps.
- title is the full course name; description is one sentence about what the learner will be able to do at the end.`,
      schema: SCHEMA,
      temperature: 0.6,
    });

    const roadmap = normalise(raw);
    if (!roadmap.modules.length) return Response.json({ error: "The AI didn't return any modules. Try again." }, { status: 502 });
    if (!roadmap.title) roadmap.title = course;
    return Response.json({ ...roadmap, model });
  } catch (err) {
    return errorResponse(err);
  }
}
