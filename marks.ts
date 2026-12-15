// Marks allocation: guarantees that the marks of all questions add up
// exactly to the selected total marks.

export const MARK_OPTIONS = [20, 30, 40, 50, 60, 75, 100] as const;

export interface MarksPlan {
  mcq: number[]; // marks per MCQ
  short: number[]; // marks per short question
  long: number[]; // marks per long question
}

/** Split `total` marks across `n` questions as evenly as possible. */
function distribute(total: number, n: number): number[] {
  if (n <= 0) return [];
  const base = Math.floor(total / n);
  const extra = total - base * n;
  return Array.from({ length: n }, (_, i) => base + (i < extra ? 1 : 0));
}

/** Suggest sensible question counts for a total mark value. */
export function suggestCounts(total: number) {
  const t = Math.max(10, total);
  const mcq = Math.max(1, Math.round(t * 0.2));
  const short = Math.max(1, Math.round((t * 0.3) / 4));
  const long = Math.max(1, Math.round((t * 0.5) / 10));
  return { mcq, short, long };
}

/**
 * Build a marks plan. MCQs get 1 mark each; the remaining marks are shared
 * between short (about 40%) and long (about 60%) questions.
 * Returns an error string when the counts cannot fit into the total.
 */
export function allocateMarks(total: number, m: number, s: number, l: number): MarksPlan | string {
  if (!Number.isFinite(total) || total < 1) return "Total marks must be at least 1.";
  if (m + s + l === 0) return "Choose at least one question.";
  if (m + s + l > total) return `You asked for ${m + s + l} questions but only ${total} marks. Each question needs at least 1 mark.`;

  // Only one kind of question: it takes every mark.
  if (s === 0 && l === 0) return { mcq: distribute(total, m), short: [], long: [] };

  const remaining = total - m; // marks left after 1 mark per MCQ
  if (remaining < s + l) {
    return `MCQs use ${m} marks, leaving only ${remaining} for ${s + l} written questions. Reduce the MCQs or raise the total marks.`;
  }

  let shortTotal: number;
  let longTotal: number;
  if (s > 0 && l > 0) {
    shortTotal = Math.max(s, Math.round(remaining * 0.4));
    longTotal = remaining - shortTotal;
    if (longTotal < l) {
      longTotal = l;
      shortTotal = remaining - l;
    }
  } else if (s > 0) {
    shortTotal = remaining;
    longTotal = 0;
  } else {
    shortTotal = 0;
    longTotal = remaining;
  }

  return {
    mcq: distribute(m, m).map(() => 1),
    short: distribute(shortTotal, s),
    long: distribute(longTotal, l),
  };
}

export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
