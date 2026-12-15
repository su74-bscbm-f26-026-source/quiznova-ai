// Talks to the backend (/api/generate -> Gemini). If the live AI is not available,
// it falls back to the offline Local Study Engine and CLEARLY says so
// (the result carries mode: "local"). We never present local output as AI output.

import { findSampleContent } from "../data/samples";
import { localGenerate } from "./localEngine";
import { countWords, logActivity } from "./storage";
import type { GenResult, MCQ, Params, Task } from "./types";

let aiAvailable: boolean | null = null; // null = not checked yet

/** Ask the server if live AI is configured. Safe to call at any time. */
export async function checkHealth(): Promise<boolean> {
  try {
    const res = await fetch("/api/health", { headers: { Accept: "application/json" } });
    const isJson = (res.headers.get("content-type") || "").includes("json");
    if (!res.ok || !isJson) return (aiAvailable = false);
    const j = await res.json();
    return (aiAvailable = Boolean(j.aiConfigured));
  } catch {
    return (aiAvailable = false);
  }
}

/* ---- light validation of AI replies so the UI never crashes on odd JSON ---- */

const arr = <T,>(v: unknown, f: (x: unknown) => T): T[] => (Array.isArray(v) ? v.map(f) : []);
const str = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));

function fixMcq(x: unknown): MCQ {
  const o = (x ?? {}) as Record<string, unknown>;
  const options = arr(o.options, str).slice(0, 4);
  while (options.length < 4) options.push("—");
  const idx = Number(o.answerIndex);
  return {
    question: str(o.question),
    options,
    answerIndex: Number.isInteger(idx) && idx >= 0 && idx < 4 ? idx : 0,
    explanation: str(o.explanation),
    topic: str(o.topic) || undefined,
  };
}
const fixShort = (x: unknown) => {
  const o = (x ?? {}) as Record<string, unknown>;
  return { question: str(o.question), answer: str(o.answer), points: arr(o.points, str), topic: str(o.topic) || undefined };
};
const fixLong = (x: unknown) => {
  const o = (x ?? {}) as Record<string, unknown>;
  return {
    question: str(o.question), explanation: str(o.explanation), outline: arr(o.outline, str),
    headings: arr(o.headings, str), examples: arr(o.examples, str), keyPoints: arr(o.keyPoints, str), topic: str(o.topic) || undefined,
  };
};
const fixTerm = (x: unknown) => {
  const o = (x ?? {}) as Record<string, unknown>;
  return { term: str(o.term), meaning: str(o.meaning) };
};

function normalize(task: Task, d: unknown): unknown {
  const o = (d ?? {}) as Record<string, unknown>;
  switch (task) {
    case "mcq":
    case "gap":
      return arr(d, fixMcq).filter((q) => q.question);
    case "short":
      return arr(d, fixShort).filter((q) => q.question);
    case "long":
      return arr(d, fixLong).filter((q) => q.question);
    case "flashcards":
      return arr(d, (x) => ({ front: str((x as Record<string, unknown>)?.front), back: str((x as Record<string, unknown>)?.back) })).filter((c) => c.front);
    case "summary":
      return {
        short: str(o.short), detailed: str(o.detailed), mainPoints: arr(o.mainPoints, str),
        definitions: arr(o.definitions, fixTerm), keyConcepts: arr(o.keyConcepts, str), revision: str(o.revision),
      };
    case "notes":
      return {
        title: str(o.title) || "Study Notes",
        sections: arr(o.sections, (s) => {
          const q = (s ?? {}) as Record<string, unknown>;
          return { heading: str(q.heading), definition: str(q.definition) || undefined, points: arr(q.points, str), example: str(q.example) || undefined };
        }),
        keyTerms: arr(o.keyTerms, fixTerm),
        revision: arr(o.revision, str),
      };
    case "paper":
      return { mcqs: arr(o.mcqs, fixMcq), shorts: arr(o.shorts, fixShort), longs: arr(o.longs, fixLong) };
  }
}

const isEmpty = (task: Task, d: unknown) => {
  if (Array.isArray(d)) return d.length === 0;
  if (task === "paper") {
    const p = d as { mcqs: unknown[]; shorts: unknown[]; longs: unknown[] };
    return p.mcqs.length + p.shorts.length + p.longs.length === 0;
  }
  if (task === "summary") return !(d as { short: string }).short;
  if (task === "notes") return (d as { sections: unknown[] }).sections.length === 0;
  return false;
};

/** Generate study material for a task. */
export async function generate<T>(task: Task, text: string, params: Params): Promise<GenResult<T>> {
  const trimmed = text.trim();
  let aiProblem = "";

  // 1) Try the live AI service
  if (aiAvailable !== false) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 70_000);
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task, text: trimmed.slice(0, 60_000), params }),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      const isJson = (res.headers.get("content-type") || "").includes("json");
      if (!isJson) {
        aiAvailable = false; // no backend here (e.g. static hosting)
        aiProblem = "The AI backend is not running on this deployment.";
      } else {
        const j = await res.json();
        if (res.ok && j.data !== undefined) {
          const data = normalize(task, j.data);
          if (!isEmpty(task, data)) {
            logActivity(task, countWords(trimmed), "ai");
            return { data: data as T, mode: "ai" };
          }
          aiProblem = "The AI returned an empty result.";
        } else {
          if (res.status === 503) aiAvailable = false;
          aiProblem = j.error || `The AI service failed (${res.status}).`;
        }
      }
    } catch (e) {
      aiProblem = (e as Error).name === "AbortError" ? "The AI service took too long to answer." : "Could not reach the AI service.";
    }
  } else {
    aiProblem = "Live AI is not configured on this deployment.";
  }

  // 2) Offline local engine (clearly labelled as NOT AI)
  let source = trimmed;
  let usedSample = false;
  if (countWords(source) < 40) {
    const found = findSampleContent(params.subject, `${params.topic ?? ""},${params.chapter ?? ""}`);
    if (found) {
      source = found;
      usedSample = true;
    }
  }
  try {
    const out = localGenerate(task, source, params);
    logActivity(task, countWords(source), "local");
    const notes = [
      `${aiProblem} Showing results from the offline local engine instead (rule-based, not AI).`,
      usedSample ? "Your topic matched built-in sample material, so that was used as the source." : "",
      out.notice ?? "",
    ].filter(Boolean);
    return { data: out.data as T, mode: "local", notice: notes.join(" ") };
  } catch (e) {
    // Explain both failures
    throw new Error(`${(e as Error).message} (${aiProblem})`);
  }
}
