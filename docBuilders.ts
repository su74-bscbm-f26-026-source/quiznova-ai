// Turns each tool's result into a Doc (see doc.ts) for preview, print, TXT and Word export.

import type { Block, Doc } from "./doc";
import { letter, safeName } from "./doc";
import type { Flashcard, LongQ, MCQ, NotesResult, PaperResult, Params, ShortQ, SummaryResult } from "./types";
import type { MarksPlan } from "./marks";
import { sum } from "./marks";

const today = () => new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });

export function mcqDoc(mcqs: MCQ[], title: string, withKey = true): Doc {
  const blocks: Block[] = [
    { t: "title", text: title, sub: `${mcqs.length} Multiple Choice Questions` },
    { t: "p", text: "Choose the one best answer for each question.", italic: true },
  ];
  mcqs.forEach((q, i) => blocks.push({ t: "q", num: i + 1, text: q.question, options: q.options }));
  if (withKey) {
    blocks.push({ t: "pb" }, { t: "h2", text: "Answer Key & Explanations" });
    mcqs.forEach((q, i) =>
      blocks.push({ t: "kv", label: `Q${i + 1}`, text: `(${letter(q.answerIndex)}) ${q.options[q.answerIndex]}${q.explanation ? ` — ${q.explanation}` : ""}` }),
    );
  }
  return { title, filename: safeName(title) + "_MCQs", blocks };
}

export function summaryDoc(r: SummaryResult, title: string): Doc {
  const blocks: Block[] = [{ t: "title", text: title, sub: "Summary" }];
  blocks.push({ t: "h2", text: "Short Summary" }, { t: "p", text: r.short });
  blocks.push({ t: "h2", text: "Detailed Summary" });
  r.detailed.split(/\n\n+/).forEach((p) => blocks.push({ t: "p", text: p }));
  if (r.mainPoints.length) blocks.push({ t: "h2", text: "Main Points" }, { t: "ul", items: r.mainPoints });
  if (r.definitions.length) {
    blocks.push({ t: "h2", text: "Important Definitions" });
    r.definitions.forEach((d) => blocks.push({ t: "kv", label: d.term, text: d.meaning }));
  }
  if (r.keyConcepts.length) blocks.push({ t: "h2", text: "Key Concepts" }, { t: "ul", items: r.keyConcepts });
  if (r.revision) blocks.push({ t: "h2", text: "Final Revision Summary" }, { t: "p", text: r.revision });
  return { title, filename: safeName(title) + "_summary", blocks };
}

export function notesDoc(r: NotesResult): Doc {
  const blocks: Block[] = [{ t: "title", text: r.title, sub: "Study Notes" }];
  r.sections.forEach((s) => {
    blocks.push({ t: "h2", text: s.heading });
    if (s.definition) blocks.push({ t: "kv", label: "Definition", text: s.definition });
    if (s.points.length) blocks.push({ t: "ul", items: s.points });
    if (s.example) blocks.push({ t: "kv", label: "Example", text: s.example });
  });
  if (r.keyTerms.length) {
    blocks.push({ t: "h2", text: "Key Terms" });
    r.keyTerms.forEach((k) => blocks.push({ t: "kv", label: k.term, text: k.meaning }));
  }
  if (r.revision.length) blocks.push({ t: "h2", text: "Revision Notes" }, { t: "ul", items: r.revision });
  return { title: r.title, filename: safeName(r.title) + "_notes", blocks };
}

export function shortDoc(qs: ShortQ[], title: string): Doc {
  const blocks: Block[] = [{ t: "title", text: title, sub: "Short Questions with Model Answers" }];
  qs.forEach((q, i) => {
    blocks.push({ t: "q", num: i + 1, text: q.question }, { t: "kv", label: "Model answer", text: q.answer });
    if (q.points.length) blocks.push({ t: "p", text: "Important points:", bold: true }, { t: "ul", items: q.points });
  });
  return { title, filename: safeName(title) + "_short_questions", blocks };
}

export function longDoc(qs: LongQ[], title: string): Doc {
  const blocks: Block[] = [{ t: "title", text: title, sub: "Long Questions with Answer Guides" }];
  qs.forEach((q, i) => {
    blocks.push({ t: "q", num: i + 1, text: q.question });
    if (q.explanation) blocks.push({ t: "kv", label: "Explanation", text: q.explanation });
    if (q.outline.length) blocks.push({ t: "p", text: "Answer outline:", bold: true }, { t: "ol", items: q.outline });
    if (q.headings.length) blocks.push({ t: "kv", label: "Important headings", text: q.headings.join(", ") });
    if (q.examples.length) blocks.push({ t: "p", text: "Relevant examples:", bold: true }, { t: "ul", items: q.examples });
    if (q.keyPoints.length) blocks.push({ t: "p", text: "Key points:", bold: true }, { t: "ul", items: q.keyPoints });
    blocks.push({ t: "rule" });
  });
  return { title, filename: safeName(title) + "_long_questions", blocks };
}

export function flashcardsDoc(cards: Flashcard[], title: string): Doc {
  const blocks: Block[] = [{ t: "title", text: title, sub: `${cards.length} Flashcards` }];
  cards.forEach((c, i) => {
    blocks.push({ t: "q", num: i + 1, text: c.front }, { t: "kv", label: "Answer", text: c.back });
  });
  return { title, filename: safeName(title) + "_flashcards", blocks };
}

/* ------------------------------ Exam paper ------------------------------ */

export interface PaperInfo {
  institution: string;
  style: string;
  title: string;
  subject: string;
  classSem: string;
  totalMarks: number;
  duration: string;
  difficulty: string;
  topics: string;
}

export function paperDoc(paper: PaperResult, info: PaperInfo, plan: MarksPlan, withKey: boolean): Doc {
  const instName = info.institution.trim() || "[Institution Name]";
  const blocks: Block[] = [
    { t: "title", text: instName, sub: `${info.style} — ${info.title || info.subject}` },
    {
      t: "meta",
      items: [
        ["Subject", info.subject || "—"],
        ["Class / Semester", info.classSem || "—"],
        ["Total Marks", String(info.totalMarks)],
        ["Time Allowed", info.duration || "—"],
        ["Candidate Name", "______________________"],
        ["Roll No.", "______________"],
        ["Date", "______________"],
        ["Difficulty", info.difficulty],
      ],
    },
    { t: "h3", text: "Instructions" },
    {
      t: "ol",
      items: [
        "Read every question carefully before answering.",
        "Attempt all questions. Marks are shown in brackets next to each question.",
        "Write clearly and neatly. Use only blue or black ink.",
        paper.mcqs.length ? "In the MCQ section, choose only one option for each question." : "",
        "Cheating or the use of unfair means is strictly prohibited.",
      ].filter(Boolean),
    },
  ];

  let sec = 0;
  const secName = () => String.fromCharCode(65 + sec++);

  if (paper.mcqs.length) {
    blocks.push({ t: "h2", text: `Section ${secName()} — Multiple Choice Questions`, right: `${sum(plan.mcq)} Marks` });
    paper.mcqs.forEach((q, i) => blocks.push({ t: "q", num: i + 1, text: q.question, marks: plan.mcq[i], options: q.options }));
  }
  if (paper.shorts.length) {
    blocks.push({ t: "h2", text: `Section ${secName()} — Short Questions`, right: `${sum(plan.short)} Marks` });
    paper.shorts.forEach((q, i) => blocks.push({ t: "q", num: i + 1, text: q.question, marks: plan.short[i] }));
  }
  if (paper.longs.length) {
    blocks.push({ t: "h2", text: `Section ${secName()} — Long Questions`, right: `${sum(plan.long)} Marks` });
    paper.longs.forEach((q, i) => blocks.push({ t: "q", num: i + 1, text: q.question, marks: plan.long[i] }));
  }

  // Marks distribution table
  const rows: string[][] = [];
  const row = (name: string, marks: number[]) => {
    if (!marks.length) return;
    const each = new Set(marks).size === 1 ? String(marks[0]) : `${Math.min(...marks)}–${Math.max(...marks)}`;
    rows.push([name, String(marks.length), each, String(sum(marks))]);
  };
  row("MCQs", plan.mcq);
  row("Short Questions", plan.short);
  row("Long Questions", plan.long);
  rows.push(["Total", String(plan.mcq.length + plan.short.length + plan.long.length), "", String(sum(plan.mcq) + sum(plan.short) + sum(plan.long))]);
  blocks.push({ t: "h3", text: "Marks Distribution" }, { t: "table", head: ["Section", "Questions", "Marks each", "Total marks"], rows });
  blocks.push({ t: "p", text: "— End of Question Paper —", italic: true });

  if (withKey) {
    blocks.push({ t: "pb" }, { t: "title", text: "Answer Key (Teacher Copy)", sub: `${info.subject} — ${info.title}` });
    if (paper.mcqs.length) {
      blocks.push({ t: "h2", text: "MCQ Answers" });
      paper.mcqs.forEach((q, i) =>
        blocks.push({ t: "kv", label: `Q${i + 1}`, text: `(${letter(q.answerIndex)}) ${q.options[q.answerIndex]}${q.explanation ? ` — ${q.explanation}` : ""}` }),
      );
    }
    if (paper.shorts.length) {
      blocks.push({ t: "h2", text: "Short Question Answers" });
      paper.shorts.forEach((q, i) => blocks.push({ t: "kv", label: `Q${i + 1} [${plan.short[i]} marks]`, text: q.answer }));
    }
    if (paper.longs.length) {
      blocks.push({ t: "h2", text: "Long Question Answer Outlines" });
      paper.longs.forEach((q, i) => {
        blocks.push({ t: "p", text: `Q${i + 1} [${plan.long[i]} marks]: ${q.question}`, bold: true });
        if (q.outline.length) blocks.push({ t: "ul", items: q.outline });
        if (q.keyPoints.length) blocks.push({ t: "kv", label: "Key points", text: q.keyPoints.join(" • ") });
      });
    }
    blocks.push({ t: "p", text: "Teachers should review all AI-generated questions and answers before distributing the paper.", italic: true });
  }

  return { title: `${info.subject} — ${info.title}`, filename: safeName(`${info.subject}_${info.title}`) + (withKey ? "_with_key" : "_paper"), blocks };
}

export const paramsTitle = (p: Params, fallback: string) => p.topic || p.subject || fallback;
export { today };
