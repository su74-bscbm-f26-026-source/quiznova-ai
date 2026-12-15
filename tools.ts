// Registry of all tools: used by the homepage cards, the navigation and the footer.

export type ToolId = "mcq" | "summary" | "notes" | "paper" | "short" | "long" | "flashcards" | "gap" | "dashboard";

export interface ToolInfo {
  id: ToolId;
  name: string;
  short: string;
  desc: string;
  href: string;
  action: string;
}

export const TOOLS: ToolInfo[] = [
  { id: "mcq", name: "AI MCQ Generator", short: "MCQs", desc: "Create multiple-choice questions with answers and explanations. Edit, practise, share and download.", href: "#/tools/mcq", action: "Create MCQs" },
  { id: "summary", name: "AI Summary", short: "Summary", desc: "Turn long chapters and notes into short summaries, main points, definitions and revision lines.", href: "#/tools/summary", action: "Summarise Text" },
  { id: "notes", name: "AI Notes Maker", short: "Notes", desc: "Get organised study notes with headings, definitions, examples and revision points.", href: "#/tools/notes", action: "Make Notes" },
  { id: "paper", name: "Exam Paper Generator", short: "Exam Paper", desc: "Build a professional paper with MCQs, short and long questions that add up to your exact total marks.", href: "#/paper", action: "Generate Paper" },
  { id: "short", name: "Short Questions", short: "Short Qs", desc: "Generate short-answer questions with model answers and important points.", href: "#/tools/short", action: "Create Short Questions" },
  { id: "long", name: "Long Questions", short: "Long Qs", desc: "Detailed exam questions with answer outlines, headings, examples and key points.", href: "#/tools/long", action: "Create Long Questions" },
  { id: "flashcards", name: "Flashcards", short: "Flashcards", desc: "Flip-style flashcards from your study text with progress tracking.", href: "#/tools/flashcards", action: "Make Flashcards" },
  { id: "gap", name: "Knowledge Gap Detector", short: "Knowledge Gap", desc: "Answer a self-check quiz and find the topics you should revise based on your real answers.", href: "#/tools/gap", action: "Check My Knowledge" },
  { id: "dashboard", name: "Study Dashboard", short: "Dashboard", desc: "See your activity on this device: generations, words processed and recent tools. No login.", href: "#/dashboard", action: "Open Dashboard" },
];

export const TOOL_LABEL: Record<string, string> = {
  mcq: "MCQ Generator", summary: "Summary", notes: "Notes Maker", paper: "Exam Paper", short: "Short Questions",
  long: "Long Questions", flashcards: "Flashcards", gap: "Knowledge Gap",
};
