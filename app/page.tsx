"use client";

import { useMemo, useState } from "react";

type Result = {
  summary: string;
  paths: Array<{
    title: string;
    fit_reason: string;
    what_you_do: string[];
    skills_to_learn_next: string[];
    projects: Array<{ name: string; description: string; stack: string[] }>;
    resources: string[];
    "30_day_plan": Array<{ week: number; actions: string[] }>;
  }>;
  next_steps_today: string[];
};

export default function Home() {
  const [major, setMajor] = useState("");
  const [year, setYear] = useState("");
  const [skills, setSkills] = useState("");
  const [interests, setInterests] = useState("");
  const [goals, setGoals] = useState("");
  const [constraints, setConstraints] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  const canGenerate = useMemo(() => {
    return !loading && major.trim() && skills.trim() && interests.trim() && goals.trim();
  }, [loading, major, skills, interests, goals]);

  async function generate() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ major, year, skills, interests, goals, constraints }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.error ?? "Request failed.");
      } else {
        setResult(data as Result);
      }
    } catch (e: any) {
      setError(e?.message ?? "Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="space-y-1">
          <h1 className="text-3xl font-bold">AI Career Path Generator</h1>
          <p className="text-gray-600">
            Fill the boxes → click Generate → get 3 realistic career paths.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl bg-white p-5 shadow space-y-4">
            <h2 className="text-lg font-semibold">Your info</h2>

            <Field label="Major" value={major} setValue={setMajor} placeholder="Computer Science" />
            <Field label="Year/Level (optional)" value={year} setValue={setYear} placeholder="2nd year, sophomore..." />

            <Area
              label="Skills (comma-separated)"
              value={skills}
              setValue={setSkills}
              placeholder="Python, C++, React, SQL, data structures..."
              rows={4}
            />

            <Area
              label="Interests"
              value={interests}
              setValue={setInterests}
              placeholder="Fintech, AR/VR, robotics, music tech..."
              rows={3}
            />

            <Area
              label="Goals"
              value={goals}
              setValue={setGoals}
              placeholder="Get a Summer 2026 internship, build a portfolio, improve interviews..."
              rows={3}
            />

            <Area
              label="Constraints (optional)"
              value={constraints}
              setValue={setConstraints}
              placeholder="Only 1 hour/day, no paid tools, prefer remote..."
              rows={2}
            />

            <button
              onClick={generate}
              disabled={!canGenerate}
              className="w-full rounded-xl bg-black px-4 py-3 text-white disabled:opacity-50"
            >
              {loading ? "Generating..." : "Generate career paths"}
            </button>

            {error && (
              <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}
          </section>

          <section className="rounded-2xl bg-white p-5 shadow space-y-4">
            <h2 className="text-lg font-semibold">Results</h2>

            {!result ? (
              <p className="text-gray-500">
                Your career paths will show up here after you generate them.
              </p>
            ) : (
              <div className="space-y-6">
                <div className="rounded-xl border p-4">
                  <h3 className="font-semibold">Summary</h3>
                  <p className="text-sm text-gray-700 mt-1">{result.summary}</p>
                </div>

                <div className="rounded-xl border p-4">
                  <h3 className="font-semibold">Next steps today</h3>
                  <ul className="list-disc pl-6 text-sm text-gray-700 mt-2 space-y-1">
                    {result.next_steps_today.map((x, i) => (
                      <li key={i}>{x}</li>
                    ))}
                  </ul>
                </div>

                {result.paths.map((p, idx) => (
                  <div key={idx} className="rounded-2xl border p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-bold">{idx + 1}. {p.title}</h3>
                    </div>

                    <Block title="Why it fits you">
                      <p className="text-sm text-gray-700">{p.fit_reason}</p>
                    </Block>

                    <Block title="What you do">
                      <ul className="list-disc pl-6 text-sm text-gray-700 space-y-1">
                        {p.what_you_do.map((x, i) => <li key={i}>{x}</li>)}
                      </ul>
                    </Block>

                    <Block title="Skills to learn next">
                      <div className="flex flex-wrap gap-2">
                        {p.skills_to_learn_next.map((s, i) => (
                          <span key={i} className="rounded-full bg-gray-100 px-3 py-1 text-xs">
                            {s}
                          </span>
                        ))}
                      </div>
                    </Block>

                    <Block title="Projects (1–2 weeks each)">
                      <div className="space-y-3">
                        {p.projects.map((pr, i) => (
                          <div key={i} className="rounded-xl bg-gray-50 p-3">
                            <div className="font-semibold text-sm">{pr.name}</div>
                            <div className="text-sm text-gray-700 mt-1">{pr.description}</div>
                            <div className="text-xs text-gray-500 mt-2">
                              Stack: {pr.stack.join(", ")}
                            </div>
                          </div>
                        ))}
                      </div>
                    </Block>

                    <Block title="30-day plan">
                      <div className="space-y-3">
                        {p["30_day_plan"].map((w) => (
                          <div key={w.week} className="rounded-xl bg-gray-50 p-3">
                            <div className="font-semibold text-sm">Week {w.week}</div>
                            <ul className="list-disc pl-6 text-sm text-gray-700 mt-1 space-y-1">
                              {w.actions.map((a, i) => <li key={i}>{a}</li>)}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </Block>

                    <Block title="Resources">
                      <ul className="list-disc pl-6 text-sm text-gray-700 space-y-1">
                        {p.resources.map((r, i) => <li key={i}>{r}</li>)}
                      </ul>
                    </Block>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <footer className="text-center text-xs text-gray-500">
          Built with Next.js + OpenAI
        </footer>
      </div>
    </main>
  );
}

function Field({
  label,
  value,
  setValue,
  placeholder,
}: {
  label: string;
  value: string;
  setValue: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="space-y-1">
      <div className="text-sm font-medium">{label}</div>
      <input
        className="w-full rounded-xl border px-3 py-2 text-sm"
        value={value}
        placeholder={placeholder}
        onChange={(e) => setValue(e.target.value)}
      />
    </div>
  );
}

function Area({
  label,
  value,
  setValue,
  placeholder,
  rows,
}: {
  label: string;
  value: string;
  setValue: (v: string) => void;
  placeholder: string;
  rows: number;
}) {
  return (
    <div className="space-y-1">
      <div className="text-sm font-medium">{label}</div>
      <textarea
        className="w-full rounded-xl border px-3 py-2 text-sm"
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => setValue(e.target.value)}
      />
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="text-sm font-semibold">{title}</div>
      {children}
    </div>
  );
}
