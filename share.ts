// Shareable quiz links. The quiz is stored inside the link itself (URL hash),
// so no account or database is needed. Anyone with the link can read the quiz.

import type { MCQ } from "./types";

export interface SharedQuiz {
  title: string;
  questions: MCQ[];
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string): string {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function buildShareLink(quiz: SharedQuiz): string {
  // Short keys keep the link compact.
  const compact = {
    t: quiz.title,
    q: quiz.questions.map((q) => [q.question, q.options, q.answerIndex, q.explanation, q.topic ?? ""]),
  };
  const data = toBase64Url(JSON.stringify(compact));
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#/quiz?d=${data}`;
}

export function parseShareData(d: string): SharedQuiz | null {
  try {
    const obj = JSON.parse(fromBase64Url(d));
    const questions: MCQ[] = (obj.q as unknown[][]).map((r) => ({
      question: String(r[0]),
      options: (r[1] as unknown[]).map(String),
      answerIndex: Number(r[2]),
      explanation: String(r[3] ?? ""),
      topic: r[4] ? String(r[4]) : undefined,
    }));
    if (!questions.length) return null;
    return { title: String(obj.t || "Shared Quiz"), questions };
  } catch {
    return null;
  }
}
