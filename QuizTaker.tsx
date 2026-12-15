import { useMemo, useState } from "react";
import { Award, Check, ChevronLeft, ChevronRight, Copy, RotateCcw, X } from "lucide-react";
import type { MCQ } from "../lib/types";
import { letter } from "../lib/doc";
import { Alert, Button, Card, TextInput } from "./ui";

interface Props {
  title: string;
  questions: MCQ[];
  onExit?: () => void;
}

/** Practice mode: answer one question at a time, get instant feedback, see a score at the end. */
export function QuizTaker({ title, questions, onExit }: Props) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [done, setDone] = useState(false);
  const [name, setName] = useState("");
  const [copied, setCopied] = useState(false);

  const score = useMemo(() => answers.filter((a, i) => a === questions[i].answerIndex).length, [answers, questions]);
  const pct = Math.round((score / questions.length) * 100);

  const restart = () => {
    setAnswers(questions.map(() => null));
    setIdx(0);
    setDone(false);
    setCopied(false);
  };

  if (done) {
    const report = [
      `QuizNova AI — Quiz result`,
      `Quiz: ${title}`,
      name.trim() ? `Student: ${name.trim()}` : "",
      `Score: ${score}/${questions.length} (${pct}%)`,
      "",
      ...questions.map((q, i) => {
        const a = answers[i];
        return `${i + 1}. ${a === q.answerIndex ? "✔" : "✘"} ${q.question}\n   Your answer: ${a === null ? "(skipped)" : `(${letter(a)}) ${q.options[a]}`}${a === q.answerIndex ? "" : `\n   Correct answer: (${letter(q.answerIndex)}) ${q.options[q.answerIndex]}`}`;
      }),
    ].filter((l) => l !== "").join("\n");

    return (
      <Card className="rise-in">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <Award className="h-8 w-8" />
          </div>
          <h3 className="text-2xl font-extrabold text-navy">
            You scored {score} / {questions.length}
          </h3>
          <p className="mt-1 text-ink">
            {pct}% — {pct >= 80 ? "Excellent work!" : pct >= 50 ? "Good effort. Review the missed questions below." : "Keep practising — review the explanations below."}
          </p>
          <div className="mx-auto mt-4 h-3 max-w-sm overflow-hidden rounded-full bg-slate-200" aria-hidden>
            <div className="h-full rounded-full bg-gradient-to-r from-aqua to-mint transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="mx-auto mt-6 max-w-md space-y-2">
          <label className="block text-sm font-semibold text-navy" htmlFor="stuname">
            Your name (optional, to include in the result text)
          </label>
          <TextInput id="stuname" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ayesha Khan" />
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="primary"
              icon={copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(report);
                  setCopied(true);
                } catch {
                  window.prompt("Copy your result:", report);
                }
              }}
            >
              {copied ? "Copied — send it to your teacher" : "Copy my result"}
            </Button>
            <Button size="sm" variant="secondary" icon={<RotateCcw className="h-4 w-4" />} onClick={restart}>
              Try again
            </Button>
            {onExit && (
              <Button size="sm" variant="ghost" onClick={onExit}>
                Back
              </Button>
            )}
          </div>
        </div>

        <ol className="mt-8 space-y-4">
          {questions.map((q, i) => {
            const a = answers[i];
            const ok = a === q.answerIndex;
            return (
              <li key={i} className={`rounded-xl border p-4 ${ok ? "border-emerald-200 bg-emerald-50/60" : "border-red-200 bg-red-50/60"}`}>
                <p className="flex gap-2 font-semibold text-navy">
                  {ok ? <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" /> : <X className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />}
                  <span>
                    {i + 1}. {q.question}
                  </span>
                </p>
                <p className="mt-1 pl-7 text-sm">
                  Your answer: <b>{a === null ? "skipped" : `(${letter(a)}) ${q.options[a]}`}</b>
                </p>
                {!ok && (
                  <p className="pl-7 text-sm">
                    Correct answer: <b className="text-emerald-700">({letter(q.answerIndex)}) {q.options[q.answerIndex]}</b>
                  </p>
                )}
                {q.explanation && <p className="pl-7 text-sm text-slate-600">{q.explanation}</p>}
              </li>
            );
          })}
        </ol>
      </Card>
    );
  }

  const q = questions[idx];
  const chosen = answers[idx];
  const answered = chosen !== null;
  const answeredCount = answers.filter((a) => a !== null).length;

  return (
    <Card className="rise-in">
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-semibold text-navy">{title}</span>
        <span className="font-mono text-xs text-slate-500">
          Question {idx + 1} of {questions.length}
        </span>
      </div>
      <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={idx + 1} aria-valuemin={1} aria-valuemax={questions.length}>
        <div className="h-full rounded-full bg-gradient-to-r from-brand to-aqua transition-all" style={{ width: `${((idx + 1) / questions.length) * 100}%` }} />
      </div>

      <h3 className="text-lg font-bold leading-snug text-navy">{q.question}</h3>
      <div className="mt-4 grid gap-2.5" role="radiogroup" aria-label="Answer options">
        {q.options.map((o, i) => {
          const isCorrect = i === q.answerIndex;
          const isChosen = chosen === i;
          let cls = "border-slate-300 bg-white hover:border-brand hover:bg-indigo-50/50";
          if (answered) {
            if (isCorrect) cls = "border-emerald-500 bg-emerald-50";
            else if (isChosen) cls = "border-red-400 bg-red-50";
            else cls = "border-slate-200 bg-white opacity-70";
          }
          return (
            <button
              key={i}
              role="radio"
              aria-checked={isChosen}
              disabled={answered}
              onClick={() => setAnswers((a) => a.map((v, k) => (k === idx ? i : v)))}
              className={`flex items-start gap-3 rounded-xl border-2 p-3.5 text-left text-sm font-medium text-navy transition ${cls}`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 font-mono text-xs font-bold">{letter(i)}</span>
              <span className="pt-0.5">{o}</span>
              {answered && isCorrect && <Check className="ml-auto h-5 w-5 shrink-0 text-emerald-600" />}
              {answered && isChosen && !isCorrect && <X className="ml-auto h-5 w-5 shrink-0 text-red-600" />}
            </button>
          );
        })}
      </div>

      {answered && (
        <Alert kind={chosen === q.answerIndex ? "success" : "error"} className="mt-4">
          <b>{chosen === q.answerIndex ? "Correct!" : `Not quite. The correct answer is (${letter(q.answerIndex)}).`}</b> {q.explanation}
        </Alert>
      )}

      <div className="mt-6 flex items-center justify-between gap-2">
        <Button variant="secondary" size="sm" disabled={idx === 0} onClick={() => setIdx(idx - 1)} icon={<ChevronLeft className="h-4 w-4" />}>
          Previous
        </Button>
        {idx < questions.length - 1 ? (
          <Button size="sm" onClick={() => setIdx(idx + 1)} icon={<ChevronRight className="h-4 w-4" />}>
            Next
          </Button>
        ) : (
          <Button size="sm" variant="success" onClick={() => setDone(true)}>
            Finish ({answeredCount}/{questions.length} answered)
          </Button>
        )}
      </div>
      {onExit && (
        <div className="mt-3 text-right">
          <button className="text-xs font-semibold text-slate-500 underline hover:text-brand" onClick={onExit}>
            Exit practice
          </button>
        </div>
      )}
    </Card>
  );
}
