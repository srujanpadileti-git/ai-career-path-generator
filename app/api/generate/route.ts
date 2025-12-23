import OpenAI from "openai";

export const runtime = "nodejs";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type Input = {
  major: string;
  year?: string;
  skills: string;
  interests: string;
  goals: string;
  constraints?: string;
};

function clean(s: unknown) {
  return String(s ?? "").trim();
}

function systemPrompt() {
  return `
You are a practical career coach for students.
You must be specific, realistic, and structured.
Avoid vague advice like "network more" unless you give exact steps.
Do NOT mention policy or safety.
Output must be valid JSON only. No markdown.
`.trim();
}

function userPrompt(data: Input) {
  return `
Create exactly 3 career paths for this person.

Inputs:
- Major: ${data.major}
- Year/Level: ${data.year ?? "Not specified"}
- Skills: ${data.skills}
- Interests: ${data.interests}
- Goals: ${data.goals}
- Constraints: ${data.constraints ?? "None"}

Return JSON with this exact shape:

{
  "summary": string,
  "paths": [
    {
      "title": string,
      "fit_reason": string,
      "what_you_do": [string, string, string],
      "skills_to_learn_next": [string, string, string, string],
      "projects": [
        {"name": string, "description": string, "stack": [string, string, string]},
        {"name": string, "description": string, "stack": [string, string, string]}
      ],
      "resources": [string, string, string],
      "30_day_plan": [
        {"week": 1, "actions": [string, string, string]},
        {"week": 2, "actions": [string, string, string]},
        {"week": 3, "actions": [string, string, string]},
        {"week": 4, "actions": [string, string, string]}
      ]
    }
  ],
  "next_steps_today": [string, string, string]
}

Rules:
- Keep it realistic for a student.
- Make each path clearly different (example: SWE vs Data Science vs Product).
- Projects must be doable in 1–2 weeks each.
- Resources can include platform names (no links needed).
`.trim();
}

export async function POST(req: Request) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return new Response(JSON.stringify({ error: "Missing OPENAI_API_KEY in .env.local" }), { status: 500 });
    }

    const body = (await req.json()) as Partial<Input>;

    const major = clean(body.major);
    const skills = clean(body.skills);
    const interests = clean(body.interests);
    const goals = clean(body.goals);

    if (!major || !skills || !interests || !goals) {
      return new Response(
        JSON.stringify({ error: "Please fill in major, skills, interests, and goals." }),
        { status: 400 }
      );
    }

    const data: Input = {
      major,
      year: clean(body.year),
      skills,
      interests,
      goals,
      constraints: clean(body.constraints),
    };

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.4,
      messages: [
        { role: "system", content: systemPrompt() },
        { role: "user", content: userPrompt(data) },
      ],
      response_format: { type: "json_object" },
    });

    const text = completion.choices?.[0]?.message?.content ?? "{}";

    // Basic JSON parse check
    let parsed: any;
    try {
      parsed = JSON.parse(text);
    } catch {
      return new Response(JSON.stringify({ error: "AI returned invalid JSON. Try again." }), { status: 500 });
    }

    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message ?? "Something went wrong." }), { status: 500 });
  }
}
