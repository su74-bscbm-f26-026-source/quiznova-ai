// LOCAL STUDY ENGINE (offline fallback — this is NOT artificial intelligence).
//
// When the live AI service (Gemini via the Hono/Netlify API) is not reachable,
// QuizNova can still build study material using simple text rules:
//   • split the text into sentences and sections
//   • detect definitions ("X is ...", "X refers to ...")
//   • rank sentences by keyword frequency
// It only re-uses sentences from the supplied study material, so it never
// invents facts. The interface always labels its output "Local engine".

import type {
  Difficulty, Flashcard, LongQ, MCQ, NotesResult, NotesSection, PaperResult, Params, ShortQ,
  SummaryResult, Task, Term,
} from "./types";

/* ------------------------------ small helpers ------------------------------ */

const STOP = new Set(
  ("a about above after again all also am an and any are as at be because been before being below between both but by can " +
    "could did do does doing down during each few for from further had has have having he her here hers him his how i if in " +
    "into is it its itself just me more most my no nor not now of off on once only or other our out over own same she should " +
    "so some such than that the their them then there these they this those through to too under until up very was we were " +
    "what when where which while who whom why will with would you your use used uses using called known many much may might " +
    "must shall one two three four five include includes including example examples called every way ways like make makes " +
    "given give gives also however thus therefore well way get gets take takes").split(" "),
);

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const endDot = (s: string) => (/[.!?…]$/.test(s.trim()) ? s.trim() : s.trim() + ".");

function clip(s: string, max: number): string {
  const t = s.trim().replace(/\s+/g, " ");
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const sp = cut.lastIndexOf(" ");
  return cut.slice(0, sp > 40 ? sp : max).replace(/[,;:\s]+$/, "") + "…";
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/* ------------------------------- text parsing ------------------------------ */

interface Section {
  heading: string;
  sentences: string[];
}

function splitSentences(block: string): string[] {
  const out: string[] = [];
  for (const rawLine of block.split(/\n+/)) {
    const line = rawLine.replace(/^\s*(?:[-•*▪●]|\d+[.)])\s+/, "").trim();
    if (!line) continue;
    for (const piece of line.split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])/)) {
      const s = piece.replace(/\s+/g, " ").trim();
      if (s.split(" ").length >= 5 && s.length >= 25) out.push(s);
    }
  }
  return out;
}

const looksLikeHeading = (line: string) => {
  const t = line.trim();
  const words = t.split(/\s+/).length;
  return t.length > 2 && t.length <= 70 && words <= 8 && /^[A-Z0-9]/.test(t) && !/[.!?:,;]$/.test(t);
};

/** Split the text into sections. "## Heading" lines (or short title-like lines) start new sections. */
function parseSections(text: string): Section[] {
  const lines = text.replace(/\r/g, "").split("\n");
  const raw: { heading: string; body: string[] }[] = [];
  let current: { heading: string; body: string[] } | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const md = /^#{1,4}\s+(.+)$/.exec(line.trim());
    const nextHasBody = (lines[i + 1] ?? "").trim().length > 60;
    if (md || (line.trim() && looksLikeHeading(line) && nextHasBody)) {
      current = { heading: (md ? md[1] : line).trim().replace(/[:#]+$/, ""), body: [] };
      raw.push(current);
    } else {
      if (!current) {
        current = { heading: "", body: [] };
        raw.push(current);
      }
      current.body.push(line);
    }
  }

  let sections: Section[] = raw
    .map((r) => ({ heading: r.heading, sentences: splitSentences(r.body.join("\n")) }))
    .filter((s) => s.sentences.length > 0);

  // No headings at all? Cut the text into chunks of 5 sentences and name each by its top keyword.
  if (sections.length === 1 && !sections[0].heading) {
    const all = sections[0].sentences;
    sections = [];
    for (let i = 0; i < all.length; i += 5) {
      const chunk = all.slice(i, i + 5);
      if (chunk.length < 2 && sections.length) {
        sections[sections.length - 1].sentences.push(...chunk);
        continue;
      }
      const kw = topKeywords(chunk.join(" "), 1)[0];
      sections.push({ heading: kw ? displayWord(kw, chunk.join(" ")) : `Part ${sections.length + 1}`, sentences: chunk });
    }
  } else {
    sections.forEach((s, i) => {
      if (!s.heading) s.heading = i === 0 ? "Introduction" : `Part ${i + 1}`;
    });
  }
  return sections;
}

/* -------------------------------- keywords -------------------------------- */

const tokenize = (t: string) => t.match(/[A-Za-z][A-Za-z'’-]{2,}/g) ?? [];

function wordFreq(text: string): Map<string, number> {
  const f = new Map<string, number>();
  for (const w of tokenize(text)) {
    const l = w.toLowerCase();
    if (STOP.has(l)) continue;
    f.set(l, (f.get(l) ?? 0) + 1);
  }
  return f;
}

function topKeywords(text: string, n: number): string[] {
  const f = wordFreq(text);
  return [...f.entries()]
    .sort((a, b) => b[1] * Math.min(b[0].length, 9) - a[1] * Math.min(a[0].length, 9))
    .slice(0, n)
    .map((e) => e[0]);
}

/** Show a keyword the way it appears in the source (keeps acronyms like CPU). */
function displayWord(lower: string, source: string): string {
  const m = new RegExp(`\\b${escapeRe(lower)}\\b`, "i").exec(source);
  const form = m ? m[0] : lower;
  return /^[A-Z]{2,}$/.test(form) ? form : cap(lower);
}

/* ------------------------------- definitions ------------------------------- */

interface Def {
  term: string;
  body: string;
  sentence: string;
}

const DEF_RE =
  /^(?:the |a |an )?(.{2,70}?)\s+(is called|is known as|is defined as|can be defined as|are called|refers to|means|states that|is|are)\s+(.{10,})$/i;
const BAD_TERM_START =
  /^(it|this|that|these|those|they|there|which|he|she|we|you|its|their|his|her|our|your|with|when|if|because|since|after|before|formula|overall|main|common|other|many|most|some|each|all|every|one|two|three|four|five|here|also|however|for|in|on|at|by|as|so|but|and|or|no|positive|negative)\b/i;
const BAD_BODY_START =
  /^(also|not|used|one of|the same|a result|due to|because|able to|made of|released|based|found|calculated|measured|arranged|located|given|affected|stored|carried|increasing|decreasing)\b/i;

function detectDef(sentence: string): Def | null {
  const m = DEF_RE.exec(sentence.replace(/[.!]$/, ""));
  if (!m) return null;
  const term = m[1].trim();
  let body = m[3].trim().replace(/^that\s+/i, "");
  if (BAD_TERM_START.test(term)) return null;
  if (/[,;:]|\b(and|or|can|will|do|does|did|has|have|had|was|were|be|been|may|must|should|would|could)\b/i.test(term)) return null;
  if (term.split(/\s+/).length > 7 || /^\d/.test(term)) return null;
  if (BAD_BODY_START.test(body) || body.split(" ").length < 3) return null;
  body = body.replace(/\s+/g, " ");
  return { term: cap(term), body, sentence };
}

/* ----------------------------- cloze (blank) items ----------------------------- */

interface Cloze {
  blanked: string;
  answer: string;
}

function keywordPool(text: string, n = 60): string[] {
  return topKeywords(text, n);
}

function makeCloze(sentence: string, pool: string[], freq: Map<string, number>): { cloze: Cloze; distractors: string[] } | null {
  const words = tokenize(sentence);
  const inSentence = new Set(words.map((w) => w.toLowerCase()));
  const cands = words
    .filter((w) => pool.includes(w.toLowerCase()) && (w.length >= 5 || /^[A-Z]{2,}$/.test(w)))
    .sort((a, b) => (freq.get(b.toLowerCase()) ?? 0) - (freq.get(a.toLowerCase()) ?? 0));
  if (!cands.length) return null;
  const answerWord = cands[Math.floor(Math.random() * Math.min(2, cands.length))];
  const lower = answerWord.toLowerCase();
  const others = pool.filter((p) => !inSentence.has(p) && p !== lower && p.length >= 4);
  if (others.length < 3) return null;
  const isAcr = /^[A-Z]{2,}$/.test(answerWord);
  const close = others
    .map((p) => ({ p, d: Math.abs(p.length - lower.length) + Math.random() * 3 }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 3)
    .map((x) => (isAcr ? x.p.toUpperCase() : /^[A-Z]/.test(answerWord) ? cap(x.p) : x.p));
  const blanked = sentence.replace(new RegExp(`\\b${escapeRe(answerWord)}\\b`, "gi"), "_____");
  if (!blanked.includes("_____")) return null;
  return { cloze: { blanked, answer: answerWord }, distractors: close };
}

/* --------------------------- candidate machinery --------------------------- */

interface Ctx {
  sections: Section[];
  defs: Def[][]; // per section
  allDefs: Def[];
  pool: string[];
  freq: Map<string, number>;
  text: string;
}

function buildCtx(text: string): Ctx {
  const sections = parseSections(text);
  const defs = sections.map((s) => s.sentences.map(detectDef).filter((d): d is Def => !!d));
  const flat = sections.flatMap((s) => s.sentences).join(" ");
  return {
    sections,
    defs,
    allDefs: defs.flat(),
    pool: keywordPool(flat),
    freq: wordFreq(flat),
    text: flat,
  };
}

interface Cand<T> {
  key: string;
  kind: "def" | "cloze";
  build: () => T | null;
}

/** Take candidates one section at a time (round robin) so every topic is covered. */
function pick<T>(perSection: Cand<T>[][], n: number, diff: Difficulty = "Medium"): T[] {
  const ordered = perSection.map((list) => {
    const defs = shuffle(list.filter((c) => c.kind === "def"));
    const clz = shuffle(list.filter((c) => c.kind === "cloze"));
    if (diff === "Easy") return [...defs, ...clz];
    if (diff === "Hard") return [...clz, ...defs];
    const mix: Cand<T>[] = [];
    for (let i = 0; i < Math.max(defs.length, clz.length); i++) {
      if (defs[i]) mix.push(defs[i]);
      if (clz[i]) mix.push(clz[i]);
    }
    return mix;
  });
  const out: T[] = [];
  const used = new Set<string>();
  const pos = ordered.map(() => 0);
  let progressed = true;
  while (out.length < n && progressed) {
    progressed = false;
    for (let s = 0; s < ordered.length && out.length < n; s++) {
      while (pos[s] < ordered[s].length) {
        const c = ordered[s][pos[s]++];
        if (used.has(c.key)) continue;
        const built = c.build();
        if (!built) continue;
        used.add(c.key);
        out.push(built);
        progressed = true;
        break;
      }
    }
  }
  return out;
}

/* ---------------------------------- MCQs ---------------------------------- */

function placeCorrect(correct: string, wrong: string[]): { options: string[]; answerIndex: number } {
  const opts = shuffle([correct, ...wrong.slice(0, 3)]);
  return { options: opts, answerIndex: opts.indexOf(correct) };
}

function mcqCandidates(ctx: Ctx): Cand<MCQ>[][] {
  return ctx.sections.map((sec, si) => {
    const list: Cand<MCQ>[] = [];
    for (const sentence of sec.sentences) {
      const def = ctx.defs[si].find((d) => d.sentence === sentence);
      if (def && ctx.allDefs.length >= 4) {
        list.push({
          key: sentence,
          kind: "def",
          build: () => {
            const others = shuffle(ctx.allDefs.filter((d) => d.term !== def.term));
            if (others.length < 3) return null;
            const reverse = Math.random() < 0.6;
            if (reverse) {
              const { options, answerIndex } = placeCorrect(def.term, others.map((o) => o.term));
              return {
                question: `Which term is described as: “${clip(def.body, 140)}”?`,
                options, answerIndex,
                explanation: `From the study material: ${endDot(def.sentence)}`,
                topic: sec.heading,
              };
            }
            const correct = clip(cap(def.body), 120);
            const { options, answerIndex } = placeCorrect(correct, others.map((o) => clip(cap(o.body), 120)));
            return {
              question: `Which of the following best describes ${def.term}?`,
              options, answerIndex,
              explanation: `From the study material: ${endDot(def.sentence)}`,
              topic: sec.heading,
            };
          },
        });
      }
      list.push({
        key: sentence,
        kind: "cloze",
        build: () => {
          const r = makeCloze(sentence, ctx.pool, ctx.freq);
          if (!r) return null;
          const { options, answerIndex } = placeCorrect(r.cloze.answer, r.distractors);
          return {
            question: `Fill in the blank: ${clip(r.cloze.blanked, 230)}`,
            options, answerIndex,
            explanation: `The complete statement is: ${endDot(sentence)}`,
            topic: sec.heading,
          };
        },
      });
    }
    return list;
  });
}

function genMCQs(ctx: Ctx, n: number, diff: Difficulty): MCQ[] {
  return pick(mcqCandidates(ctx), n, diff);
}

/* ------------------------------ short questions ------------------------------ */

function genShorts(ctx: Ctx, n: number, length: "Brief" | "Medium" | "Detailed" = "Medium"): ShortQ[] {
  const k = length === "Brief" ? 1 : length === "Medium" ? 2 : 3;
  const usedKw = new Set<string>();
  const perSection: Cand<ShortQ>[][] = ctx.sections.map((sec, si) => {
    const list: Cand<ShortQ>[] = [];
    sec.sentences.forEach((sentence, idx) => {
      const def = ctx.defs[si].find((d) => d.sentence === sentence);
      if (def) {
        list.push({
          key: sentence,
          kind: "def",
          build: () => {
            const used = sec.sentences.slice(idx, idx + k);
            return {
              question: Math.random() < 0.5 ? `What is ${def.term}?` : `Define ${def.term}.`,
              answer: used.map(endDot).join(" "),
              points: used.map((u) => clip(endDot(u), 160)),
              topic: sec.heading,
            };
          },
        });
      } else {
        list.push({
          key: sentence,
          kind: "cloze",
          build: () => {
            const kw = topKeywords(sentence, 6).find((w) => !usedKw.has(w) && ctx.pool.includes(w));
            if (!kw) return null;
            const related = sec.sentences.filter((s) => new RegExp(`\\b${escapeRe(kw)}\\b`, "i").test(s)).slice(0, k);
            if (!related.length) return null;
            usedKw.add(kw);
            return {
              question: `Write a short note on ${displayWord(kw, sentence)}.`,
              answer: related.map(endDot).join(" "),
              points: related.map((r) => clip(endDot(r), 160)),
              topic: sec.heading,
            };
          },
        });
      }
    });
    return list;
  });
  return pick(perSection, n, "Easy");
}

/* ------------------------------ long questions ------------------------------ */

const EXAMPLE_RE = /\b(for example|such as|e\.g\.|for instance|examples? (?:of|include)|includes?)\b/i;

function scoreSentences(ctx: Ctx, sentences: string[]): { s: string; score: number; i: number }[] {
  return sentences.map((s, i) => {
    const words = tokenize(s);
    const sc = words.reduce((a, w) => a + (ctx.freq.get(w.toLowerCase()) ?? 0), 0) / Math.pow(Math.max(words.length, 1), 0.6);
    return { s, score: sc * (i === 0 ? 1.2 : 1), i };
  });
}

function genLongs(ctx: Ctx, n: number, level: string = "College"): LongQ[] {
  const verb =
    level === "School" ? "Explain" : level === "University" ? "Critically discuss" : "Describe";
  const tail = level === "School" ? " in detail." : " in detail, giving suitable examples.";
  const out: LongQ[] = [];

  const makeFrom = (heading: string, sentences: string[], qText: string): LongQ => {
    const scored = scoreSentences(ctx, sentences).sort((a, b) => b.score - a.score);
    const keyPoints = scored.slice(0, 4).sort((a, b) => a.i - b.i).map((x) => clip(endDot(x.s), 150));
    const examples = sentences.filter((s) => EXAMPLE_RE.test(s)).slice(0, 2).map((s) => clip(endDot(s), 170));
    const kws = topKeywords(sentences.join(" "), 4).map((w) => displayWord(w, sentences.join(" ")));
    return {
      question: qText,
      explanation: sentences.slice(0, 2).map(endDot).join(" "),
      outline: [
        `Introduction: define and introduce ${heading}`,
        ...sentences.slice(0, 5).map((s) => `Explain: ${clip(s.replace(/[.!?]$/, ""), 110)}`),
        "Give relevant examples and write a short conclusion",
      ],
      headings: kws,
      examples,
      keyPoints,
      topic: heading,
    };
  };

  const secs = shuffle(ctx.sections.filter((s) => s.sentences.length >= 2));
  for (const sec of secs) {
    if (out.length >= n) break;
    out.push(makeFrom(sec.heading, sec.sentences, `${verb} ${sec.heading}${tail}`));
  }
  // Need more? Create questions around top keywords.
  if (out.length < n) {
    const all = ctx.sections.flatMap((s) => s.sentences);
    for (const kw of ctx.pool) {
      if (out.length >= n) break;
      const rel = all.filter((s) => new RegExp(`\\b${escapeRe(kw)}\\b`, "i").test(s));
      if (rel.length < 2) continue;
      const name = displayWord(kw, rel[0]);
      if (out.some((o) => o.question.toLowerCase().includes(name.toLowerCase()))) continue;
      out.push(makeFrom(name, rel.slice(0, 6), `Explain the importance of ${name} and discuss its main features.`));
    }
  }
  return out.slice(0, n);
}

/* -------------------------------- flashcards -------------------------------- */

function genFlashcards(ctx: Ctx, n: number): Flashcard[] {
  const perSection: Cand<Flashcard>[][] = ctx.sections.map((sec, si) => {
    const list: Cand<Flashcard>[] = [];
    for (const sentence of sec.sentences) {
      const def = ctx.defs[si].find((d) => d.sentence === sentence);
      if (def) {
        list.push({
          key: sentence,
          kind: "def",
          build: () => ({ front: `What is ${def.term}?`, back: endDot(cap(clip(def.body, 220))) }),
        });
      }
      list.push({
        key: sentence,
        kind: "cloze",
        build: () => {
          const r = makeCloze(sentence, ctx.pool, ctx.freq);
          return r ? { front: `Fill in the blank: ${clip(r.cloze.blanked, 220)}`, back: r.cloze.answer } : null;
        },
      });
    }
    return list;
  });
  return pick(perSection, n, "Easy");
}

/* ---------------------------------- summary ---------------------------------- */

function genSummary(ctx: Ctx): SummaryResult {
  const all = ctx.sections.flatMap((s) => s.sentences);
  if (all.length < 3) throw new Error("Please paste a little more material (at least 3 full sentences) to summarise.");
  const scored = scoreSentences(ctx, all);
  const byScore = [...scored].sort((a, b) => b.score - a.score);
  const inOrder = (items: typeof scored) => [...items].sort((a, b) => a.i - b.i).map((x) => endDot(x.s));

  const shortSentences = inOrder(byScore.slice(0, Math.min(2, all.length)));
  const detailedN = Math.min(14, Math.max(4, Math.ceil(all.length * 0.3)));
  const detailed = inOrder(byScore.slice(0, Math.min(detailedN, all.length)));
  const main = inOrder(byScore.slice(0, Math.min(6, all.length))).map((s) => clip(s, 200));
  const definitions: Term[] = ctx.allDefs.slice(0, 8).map((d) => ({ term: d.term, meaning: endDot(cap(clip(d.body, 220))) }));
  const keyConcepts = topKeywords(ctx.text, 8).map((w) => displayWord(w, ctx.text));
  const revision = inOrder(byScore.slice(0, Math.min(4, all.length))).map((s) => clip(s, 130)).join(" • ");

  return {
    short: shortSentences.join(" "),
    detailed: detailed.join(" "),
    mainPoints: main,
    definitions,
    keyConcepts,
    revision,
  };
}

/* ----------------------------------- notes ----------------------------------- */

function genNotes(ctx: Ctx, params: Params): NotesResult {
  const level = params.noteLevel ?? "Balanced";
  const limit = level === "Simple" ? 3 : level === "Balanced" ? 5 : 99;
  const termLimit = level === "Simple" ? 5 : level === "Balanced" ? 8 : 16;

  const sections: NotesSection[] = ctx.sections.map((sec, si) => {
    const def = ctx.defs[si][0];
    const exampleSentence = sec.sentences.find((s) => EXAMPLE_RE.test(s) && s !== def?.sentence);
    const rest = sec.sentences.filter((s) => s !== def?.sentence && s !== exampleSentence);
    const points = (level === "Detailed" ? rest : scoreSentences(ctx, rest).sort((a, b) => b.score - a.score).slice(0, limit).sort((a, b) => a.i - b.i).map((x) => x.s)).map(
      (s) => (level === "Simple" ? clip(endDot(s), 130) : endDot(s)),
    );
    return {
      heading: sec.heading,
      definition: def ? `${def.term}: ${endDot(cap(clip(def.body, level === "Detailed" ? 300 : 180)))}` : undefined,
      points,
      example: level === "Simple" ? undefined : exampleSentence ? endDot(exampleSentence) : undefined,
    };
  });

  const keyTerms: Term[] = ctx.allDefs.slice(0, termLimit).map((d) => ({ term: d.term, meaning: endDot(cap(clip(d.body, 140))) }));
  const revision = ctx.sections.map((sec) => {
    const best = scoreSentences(ctx, sec.sentences).sort((a, b) => b.score - a.score)[0];
    return `${sec.heading}: ${clip(endDot(best.s), 140)}`;
  });

  return {
    title: params.topic?.trim() || params.subject?.trim() || (ctx.sections.length > 1 ? ctx.sections[0].heading + " & more" : ctx.sections[0].heading) || "Study Notes",
    sections,
    keyTerms,
    revision: level === "Simple" ? revision.slice(0, 5) : revision,
  };
}

/* --------------------------------- public API --------------------------------- */

export interface LocalOutput {
  data: unknown;
  notice?: string;
}

export function localGenerate(task: Task, text: string, params: Params): LocalOutput {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words < 40) {
    throw new Error(
      "The offline engine needs study material to work from (at least about 40 words). Paste text, upload a file, or load one of the sample topics.",
    );
  }
  const ctx = buildCtx(text);
  if (ctx.sections.reduce((a, s) => a + s.sentences.length, 0) < 3) {
    throw new Error("The text is too short or has too few full sentences. Please add more study material.");
  }

  const diff = params.difficulty ?? "Mixed";
  const short = (got: number, want: number, what: string) =>
    got < want ? `Only ${got} of ${want} ${what} could be built from the supplied material. Add more text to get more.` : undefined;

  switch (task) {
    case "mcq":
    case "gap": {
      const want = params.count ?? 10;
      const data = genMCQs(ctx, want, diff);
      if (!data.length) throw new Error("Could not build questions from this text. Try longer material with clear definitions.");
      return { data, notice: short(data.length, want, "questions") };
    }
    case "short": {
      const want = params.count ?? 8;
      const data = genShorts(ctx, want, params.answerLength);
      if (!data.length) throw new Error("Could not build short questions from this text. Try longer material.");
      return { data, notice: short(data.length, want, "questions") };
    }
    case "long": {
      const want = params.count ?? 4;
      const data = genLongs(ctx, want, params.level);
      if (!data.length) throw new Error("Could not build long questions from this text. Try longer material with several topics.");
      return { data, notice: short(data.length, want, "questions") };
    }
    case "flashcards": {
      const want = params.count ?? 10;
      const data = genFlashcards(ctx, want);
      if (!data.length) throw new Error("Could not build flashcards from this text. Try longer material.");
      return { data, notice: short(data.length, want, "flashcards") };
    }
    case "summary": {
      const data = genSummary(ctx);
      return {
        data,
        notice: params.simpleLanguage
          ? "Simple-language rewriting needs the live AI service. The local engine only selects the most important sentences from your text."
          : undefined,
      };
    }
    case "notes":
      return { data: genNotes(ctx, params) };
    case "paper": {
      const m = params.mcqCount ?? 0, s = params.shortCount ?? 0, l = params.longCount ?? 0;
      const data: PaperResult = {
        mcqs: m ? genMCQs(ctx, m, diff) : [],
        shorts: s ? genShorts(ctx, s, "Medium") : [],
        longs: l ? genLongs(ctx, l, params.level) : [],
      };
      const missing: string[] = [];
      if (data.mcqs.length < m) missing.push(`${data.mcqs.length}/${m} MCQs`);
      if (data.shorts.length < s) missing.push(`${data.shorts.length}/${s} short questions`);
      if (data.longs.length < l) missing.push(`${data.longs.length}/${l} long questions`);
      return {
        data,
        notice: missing.length
          ? `The study material was only enough for ${missing.join(", ")}. Marks were re-balanced so the paper still adds up to the total.`
          : undefined,
      };
    }
  }
}
