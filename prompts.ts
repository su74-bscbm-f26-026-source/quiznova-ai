// Prompt builders for every QuizNova AI task.
// Each prompt asks Gemini to answer with JSON in exactly the shape the frontend expects
// (see src/lib/types.ts).

export type Task = "mcq" | "summary" | "notes" | "short" | "long" | "flashcards" | "gap" | "paper";

export interface Params {
  subject?: string;
  topic?: string;
  chapter?: string;
  level?: string;
  difficulty?: string;
  count?: number;
  answerLength?: string;
  simpleLanguage?: boolean;
  noteLevel?: string;
  mcqCount?: number;
  shortCount?: number;
  longCount?: number;
  paperStyle?: string;
  totalMarks?: number;
  variation?: number;
}

const MCQ_SHAPE = `{"question": string, "options": [string, string, string, string], "answerIndex": number (0-3), "explanation": string (1-2 sentences), "topic": string}`;
const SHORT_SHAPE = `{"question": string, "answer": string (model answer), "points": [string] (important points), "topic": string}`;
const LONG_SHAPE = `{"question": string, "explanation": string, "outline": [string] (answer outline steps), "headings": [string] (important headings), "examples": [string], "keyPoints": [string], "topic": string}`;

const clamp = (n: unknown, min: number, max: number, fallback: number) => {
  const v = Number(n);
  return Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
};

function context(p: Params): string {
  const lines = [
    p.subject && `Subject: ${p.subject}`,
    p.topic && `Topic: ${p.topic}`,
    p.chapter && `Chapter: ${p.chapter}`,
    p.level && `Student level: ${p.level}`,
    p.difficulty && `Difficulty: ${p.difficulty}`,
  ].filter(Boolean);
  return lines.join("\n");
}

const RULES = `Rules:
- Reply with ONE valid JSON value only. No markdown, no code fences, no commentary.
- Be factually careful. If you are unsure of a fact, leave it out instead of guessing.
- Use clear wording suitable for students.`;

function sourceBlock(text: string, needsSource: boolean): string {
  if (text.trim()) {
    return `STUDY MATERIAL (base everything ONLY on this material; do not add facts that are not supported by it):\n"""\n${text}\n"""`;
  }
  return needsSource
    ? "No study material was provided."
    : "No study material was provided, so use accurate, standard textbook knowledge about the subject and topic above.";
}

export function buildPrompt(task: Task, text: string, p: Params): string {
  const ctx = context(p);
  const diversity = p.variation ? `\n(Variation seed ${p.variation}: produce a different set of questions than before.)` : "";

  switch (task) {
    case "mcq":
    case "gap": {
      const n = clamp(p.count, 1, 30, 10);
      return `You are an expert exam-question writer.
${ctx}
${sourceBlock(text, false)}

Create exactly ${n} multiple-choice questions. Each has exactly 4 options, exactly one correct answer, and a short explanation.
Spread the questions across different sub-topics and put the sub-topic name in "topic".
Return a JSON array of objects shaped like: ${MCQ_SHAPE}
${RULES}${diversity}`;
    }
    case "short": {
      const n = clamp(p.count, 1, 20, 8);
      return `You are an expert exam-question writer.
${ctx}
Answer length: ${p.answerLength ?? "Medium"}
${sourceBlock(text, false)}

Create exactly ${n} short-answer questions with simple, understandable wording, a model answer and important points.
Return a JSON array of objects shaped like: ${SHORT_SHAPE}
${RULES}${diversity}`;
    }
    case "long": {
      const n = clamp(p.count, 1, 10, 4);
      return `You are an expert exam-question writer.
${ctx}
${sourceBlock(text, false)}

Create exactly ${n} detailed long examination questions suitable for the student level above. For each include an explanation, an answer outline, important headings, relevant examples and key points.
Return a JSON array of objects shaped like: ${LONG_SHAPE}
${RULES}${diversity}`;
    }
    case "flashcards": {
      const n = clamp(p.count, 1, 40, 10);
      return `You are a study coach.
${ctx}
${sourceBlock(text, false)}

Create exactly ${n} flashcards. "front" is a question, "back" is a concise answer.
Return a JSON array of objects shaped like: {"front": string, "back": string}
${RULES}${diversity}`;
    }
    case "summary":
      return `You are a careful study assistant.
${ctx}
${sourceBlock(text, true)}

Summarise the study material. Do NOT invent information that is not in the material.
${p.simpleLanguage ? "Use very simple language that a beginner can understand." : "Use clear academic language."}
Return a JSON object shaped like:
{"short": string (2-3 sentences), "detailed": string (several paragraphs separated by \\n\\n), "mainPoints": [string], "definitions": [{"term": string, "meaning": string}], "keyConcepts": [string], "revision": string (a compact final revision summary)}
${RULES}`;
    case "notes":
      return `You are a study-notes writer.
${ctx}
Note level: ${p.noteLevel ?? "Balanced"} (Simple = short and easy, Balanced = standard, Detailed = thorough)
${sourceBlock(text, false)}

Create organised exam-preparation notes with a topic heading, subheadings, definitions, bullet points, examples, key terms and revision notes.
Return a JSON object shaped like:
{"title": string, "sections": [{"heading": string, "definition": string (optional), "points": [string], "example": string (optional)}], "keyTerms": [{"term": string, "meaning": string}], "revision": [string]}
${RULES}`;
    case "paper": {
      const m = clamp(p.mcqCount, 0, 50, 10);
      const s = clamp(p.shortCount, 0, 30, 5);
      const l = clamp(p.longCount, 0, 10, 3);
      return `You are a senior examiner preparing a ${p.paperStyle ?? "University Test"} paper.
${ctx}
Total marks of the paper: ${p.totalMarks ?? "not fixed"} (marks are assigned by the application, you only write the questions).
${sourceBlock(text, false)}

Write exactly ${m} MCQs, ${s} short questions and ${l} long questions that cover the topics fairly and match the difficulty and level.
MCQs need exactly 4 options, one correct answerIndex (0-3) and a short explanation.
Return a JSON object shaped like:
{"mcqs": [${MCQ_SHAPE}], "shorts": [${SHORT_SHAPE}], "longs": [${LONG_SHAPE}]}
${RULES}${diversity}`;
    }
  }
}
