// QuizNova AI — backend API (Hono on Netlify Functions).
//
//   GET  /api/health    -> tells the frontend whether live AI is configured
//   POST /api/generate  -> builds a prompt for a task and calls Google Gemini
//
// SECURITY: the Gemini key lives ONLY in server environment variables
// (GEMINI_API_KEY). It is never sent to the browser.
//
// If you use Netlify AI Gateway, Netlify injects GEMINI_API_KEY and
// GOOGLE_GEMINI_BASE_URL automatically and this code picks them up.

import { Hono } from "hono";
import { buildPrompt, type Params, type Task } from "./lib/prompts";

const TASKS: Task[] = ["mcq", "summary", "notes", "short", "long", "flashcards", "gap", "paper"];
const MAX_TEXT = 60_000; // characters of study material accepted per request

const app = new Hono().basePath("/api");

app.get("/health", (c) =>
  c.json({
    ok: true,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    provider: "gemini",
  }),
);

app.post("/generate", async (c) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return c.json({ error: "AI is not configured on this server (missing GEMINI_API_KEY)." }, 503);
  }

  let body: { task?: string; text?: string; params?: Params };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid request body." }, 400);
  }

  const task = body.task as Task;
  if (!TASKS.includes(task)) return c.json({ error: "Unknown task." }, 400);

  const text = String(body.text ?? "").slice(0, MAX_TEXT);
  const prompt = buildPrompt(task, text, body.params ?? {});

  const base = process.env.GOOGLE_GEMINI_BASE_URL || "https://generativelanguage.googleapis.com";
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  try {
    const res = await fetch(`${base}/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.6 },
      }),
    });

    if (!res.ok) {
      const status = res.status === 429 ? 429 : 502;
      const msg = res.status === 429 ? "The AI service is busy or the quota is used up. Please try again shortly." : `The AI service returned an error (${res.status}).`;
      return c.json({ error: msg }, status);
    }

    const json = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const raw = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    // Models sometimes wrap JSON in code fences even when told not to.
    const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "").trim();
    try {
      return c.json({ data: JSON.parse(cleaned), provider: "gemini", model });
    } catch {
      return c.json({ error: "The AI reply could not be understood. Please try again." }, 502);
    }
  } catch {
    return c.json({ error: "Could not reach the AI service." }, 502);
  }
});

// Netlify Functions entry point
export default async (req: Request) => app.fetch(req);
export const config = { path: "/api/*" };
