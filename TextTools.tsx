import { BookOpenText, FileText, NotebookPen, ScrollText } from "lucide-react";
import { ResultTool } from "./toolkit";
import { longDoc, notesDoc, shortDoc, summaryDoc } from "../lib/docBuilders";
import type { LongQ, NotesResult, ShortQ, SummaryResult } from "../lib/types";

export function SummaryTool() {
  return (
    <ResultTool<SummaryResult>
      cfg={{
        task: "summary",
        icon: <FileText className="h-7 w-7" />,
        title: "AI Summary Generator",
        desc: "Paste or upload study material and get a short summary, detailed summary, main points, definitions, key concepts and a revision summary.",
        fields: ["subject", "topic", "simple"],
        needText: true,
        button: "Summarise Material",
        buildDoc: (d, t) => summaryDoc(d, t),
      }}
    />
  );
}

export function NotesTool() {
  return (
    <ResultTool<NotesResult>
      cfg={{
        task: "notes",
        icon: <NotebookPen className="h-7 w-7" />,
        title: "AI Notes Maker",
        desc: "Create organised exam-preparation notes with headings, definitions, bullet points, examples, key terms and revision notes.",
        fields: ["subject", "topic", "noteLevel"],
        needText: false,
        button: "Make Study Notes",
        buildDoc: (d) => notesDoc(d),
      }}
    />
  );
}

export function ShortTool() {
  return (
    <ResultTool<ShortQ[]>
      cfg={{
        task: "short",
        icon: <ScrollText className="h-7 w-7" />,
        title: "Short Questions Generator",
        desc: "Generate short-answer questions with model answers and important points.",
        fields: ["subject", "topic", "count", "difficulty", "answerLength", "level"],
        needText: false,
        defaultCount: 8,
        countMax: 20,
        button: "Generate Short Questions",
        buildDoc: (d, t) => shortDoc(d, t),
      }}
    />
  );
}

export function LongTool() {
  return (
    <ResultTool<LongQ[]>
      cfg={{
        task: "long",
        icon: <BookOpenText className="h-7 w-7" />,
        title: "Long Questions Generator",
        desc: "Create detailed examination questions with explanations, answer outlines, headings, examples and key points for school, college or university level.",
        fields: ["subject", "topic", "count", "difficulty", "level"],
        needText: false,
        defaultCount: 4,
        countMax: 10,
        button: "Generate Long Questions",
        buildDoc: (d, t) => longDoc(d, t),
      }}
    />
  );
}
