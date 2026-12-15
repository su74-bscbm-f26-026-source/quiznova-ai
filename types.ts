// Shared data types used by every QuizNova AI tool.

export type Difficulty = "Easy" | "Medium" | "Hard" | "Mixed";
export type Level = "School" | "College" | "University";
export type Task =
  | "mcq"
  | "summary"
  | "notes"
  | "short"
  | "long"
  | "flashcards"
  | "gap"
  | "paper";

export interface MCQ {
  question: string;
  options: string[]; // always 4
  answerIndex: number; // 0-3
  explanation: string;
  topic?: string;
}

export interface ShortQ {
  question: string;
  answer: string;
  points: string[];
  topic?: string;
}

export interface LongQ {
  question: string;
  explanation: string;
  outline: string[];
  headings: string[];
  examples: string[];
  keyPoints: string[];
  topic?: string;
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface Term {
  term: string;
  meaning: string;
}

export interface SummaryResult {
  short: string;
  detailed: string;
  mainPoints: string[];
  definitions: Term[];
  keyConcepts: string[];
  revision: string;
}

export interface NotesSection {
  heading: string;
  definition?: string;
  points: string[];
  example?: string;
}

export interface NotesResult {
  title: string;
  sections: NotesSection[];
  keyTerms: Term[];
  revision: string[];
}

export interface PaperResult {
  mcqs: MCQ[];
  shorts: ShortQ[];
  longs: LongQ[];
}

/** Options that the user can set. Not every tool uses every field. */
export interface Params {
  subject?: string;
  topic?: string;
  chapter?: string;
  level?: Level;
  difficulty?: Difficulty;
  count?: number;
  answerLength?: "Brief" | "Medium" | "Detailed";
  simpleLanguage?: boolean;
  noteLevel?: "Simple" | "Balanced" | "Detailed";
  mcqCount?: number;
  shortCount?: number;
  longCount?: number;
  paperStyle?: string;
  totalMarks?: number;
  /** Increments on every regenerate so results vary. */
  variation?: number;
}

export type Mode = "ai" | "local";

export interface GenResult<T> {
  data: T;
  mode: Mode;
  /** Friendly message shown above the result (e.g. why local mode was used). */
  notice?: string;
}
