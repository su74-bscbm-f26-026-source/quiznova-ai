import { useEffect, useState } from "react";
import { Check, Link2, ListChecks, Pencil, Play, Plus, Trash2, Wand2 } from "lucide-react";
import { Alert, Button, Card, Empty, Generating, ModeBadge, TextArea, TextInput } from "../components/ui";
import { SourceInput } from "../components/SourceInput";
import { PrintOnly, ResultActions } from "../components/DocView";
import { QuizTaker } from "../components/QuizTaker";
import { AI_DISCLAIMER, checkInput, DEFAULT_OPTS, docTitle, OptionFields, ToolLayout, toParams, type Opts } from "./toolkit";
import { useGenerator } from "../lib/hooks";
import { mcqDoc } from "../lib/docBuilders";
import { letter } from "../lib/doc";
import { buildShareLink } from "../lib/share";
import type { MCQ } from "../lib/types";
import type { Sample } from "../data/samples";

export default function McqTool() {
  const gen = useGenerator<MCQ[]>("mcq");
  const [opts, setOpts] = useState<Opts>(DEFAULT_OPTS);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [questions, setQuestions] = useState<MCQ[]>([]);
  const [editing, setEditing] = useState(false);
  const [practice, setPractice] = useState(false);
  const [link, setLink] = useState("");
  const [linkMsg, setLinkMsg] = useState<{ kind: "success" | "warn"; text: string } | null>(null);
  const [showAnswers, setShowAnswers] = useState(true);

  // Keep an editable copy of the generated questions
  useEffect(() => {
    if (gen.result) {
      setQuestions(gen.result.data);
      setEditing(false);
      setPractice(false);
      setLink("");
      setLinkMsg(null);
    }
  }, [gen.result]);

  const run = (regen = false) => {
    const e = checkInput(text, opts, false);
    setErr(e);
    if (!e) gen.run(text, toParams(opts), regen);
  };

  const title = `${docTitle(opts)} — MCQ Quiz`;
  const update = (i: number, patch: Partial<MCQ>) => setQuestions((qs) => qs.map((q, k) => (k === i ? { ...q, ...patch } : q)));
  const setOption = (i: number, o: number, v: string) => setQuestions((qs) => qs.map((q, k) => (k === i ? { ...q, options: q.options.map((x, n) => (n === o ? v : x)) } : q)));

  const share = async () => {
    const l = buildShareLink({ title, questions });
    setLink(l);
    try {
      await navigator.clipboard.writeText(l);
      setLinkMsg(l.length > 8000
        ? { kind: "warn", text: "Link copied, but it is very long. Some apps may cut it off — try fewer questions." }
        : { kind: "success", text: "Student quiz link copied! Anyone with this link can take the quiz — no login needed." });
    } catch {
      setLinkMsg({ kind: "success", text: "Your student quiz link is ready below. Select and copy it." });
    }
  };

  return (
    <ToolLayout
      icon={<ListChecks className="h-7 w-7" />}
      title="AI MCQ Generator"
      desc="Create multiple-choice questions with four options, correct answers and explanations. Edit them, practise, share a student link, print or download."
      form={
        <>
          <Card className="space-y-4">
            <h2 className="text-lg font-bold text-navy">Options</h2>
            <OptionFields opts={opts} set={setOpts} fields={["subject", "topic", "chapter", "difficulty", "count"]} />
          </Card>
          <Card>
            <SourceInput value={text} onChange={setText} label="Study text (optional)" onSample={(s: Sample, t) => setOpts((o) => ({ ...o, subject: s.subject, topic: t ?? "", level: s.level }))} />
          </Card>
          {err && <Alert kind="error">{err}</Alert>}
          <Button size="lg" className="w-full" loading={gen.loading} onClick={() => run(false)} icon={<Wand2 className="h-5 w-5" />}>
            Generate MCQs
          </Button>
        </>
      }
    >
      {gen.loading && <Generating label="Writing questions…" />}
      {gen.error && !gen.loading && <Alert kind="error">{gen.error}</Alert>}
      {!gen.loading && !gen.result && !gen.error && (
        <Empty icon={<ListChecks className="h-7 w-7" />} title="Your MCQs will appear here" text="Enter a topic or paste study text, then press “Generate MCQs”." />
      )}

      {gen.result && !gen.loading && questions.length > 0 && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <ModeBadge mode={gen.result.mode} />
            <span className="font-mono text-xs text-slate-500">{questions.length} questions</span>
          </div>
          {gen.result.notice && <Alert kind={gen.result.mode === "local" ? "warn" : "info"}>{gen.result.notice}</Alert>}

          <ResultActions
            doc={mcqDoc(questions, title, true)}
            onRegenerate={() => run(true)}
            regenerating={gen.loading}
            extra={
              <>
                <Button size="sm" variant="success" onClick={() => { setPractice(!practice); setEditing(false); }} icon={<Play className="h-4 w-4" />}>
                  {practice ? "Close practice" : "Practice"}
                </Button>
                <Button size="sm" variant="secondary" onClick={() => { setEditing(!editing); setPractice(false); }} icon={editing ? <Check className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}>
                  {editing ? "Done editing" : "Edit questions"}
                </Button>
                <Button size="sm" variant="accent" onClick={share} icon={<Link2 className="h-4 w-4" />}>
                  Share quiz link
                </Button>
              </>
            }
          />

          {linkMsg && <Alert kind={linkMsg.kind}>{linkMsg.text}</Alert>}
          {link && <TextInput readOnly value={link} onFocus={(e) => e.currentTarget.select()} aria-label="Student quiz link" className="font-mono !text-xs" />}

          {practice ? (
            <QuizTaker title={title} questions={questions} onExit={() => setPractice(false)} />
          ) : editing ? (
            <div className="space-y-4">
              {questions.map((q, i) => (
                <Card key={i} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <b className="text-navy">Question {i + 1}</b>
                    <Button size="sm" variant="ghost" onClick={() => setQuestions((qs) => qs.filter((_, k) => k !== i))} icon={<Trash2 className="h-4 w-4 text-red-600" />}>
                      Delete
                    </Button>
                  </div>
                  <TextArea rows={2} value={q.question} onChange={(e) => update(i, { question: e.target.value })} aria-label={`Question ${i + 1} text`} />
                  {q.options.map((o, n) => (
                    <div key={n} className="flex items-center gap-2">
                      <input type="radio" name={`correct-${i}`} checked={q.answerIndex === n} onChange={() => update(i, { answerIndex: n })} className="h-4 w-4 accent-emerald-600" aria-label={`Option ${letter(n)} is correct`} />
                      <span className="w-5 font-mono text-xs font-bold">{letter(n)}</span>
                      <TextInput value={o} onChange={(e) => setOption(i, n, e.target.value)} aria-label={`Option ${letter(n)}`} />
                    </div>
                  ))}
                  <p className="text-xs text-slate-500">The selected circle marks the correct answer.</p>
                  <TextInput value={q.explanation} onChange={(e) => update(i, { explanation: e.target.value })} placeholder="Explanation" aria-label="Explanation" />
                </Card>
              ))}
              <Button variant="secondary" size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => setQuestions((qs) => [...qs, { question: "New question", options: ["Option A", "Option B", "Option C", "Option D"], answerIndex: 0, explanation: "" }])}>
                Add a question
              </Button>
            </div>
          ) : (
            <>
              <label className="flex items-center gap-2 text-sm font-semibold text-navy">
                <input type="checkbox" checked={showAnswers} onChange={(e) => setShowAnswers(e.target.checked)} className="h-4 w-4 accent-indigo-700" />
                Show correct answers &amp; explanations
              </label>
              <ol className="space-y-4">
                {questions.map((q, i) => (
                  <Card key={i} className="rise-in">
                    <p className="font-bold text-navy">
                      {i + 1}. {q.question}
                    </p>
                    {q.topic && <span className="mt-1 inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-brand">{q.topic}</span>}
                    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                      {q.options.map((o, n) => {
                        const right = showAnswers && n === q.answerIndex;
                        return (
                          <li key={n} className={`flex gap-2 rounded-lg border px-3 py-2 text-sm ${right ? "border-emerald-400 bg-emerald-50 font-semibold text-emerald-900" : "border-slate-200"}`}>
                            <span className="font-mono text-xs font-bold">{letter(n)}</span>
                            {o}
                          </li>
                        );
                      })}
                    </ul>
                    {showAnswers && q.explanation && <p className="mt-3 text-sm text-slate-600"><b className="text-navy">Why: </b>{q.explanation}</p>}
                  </Card>
                ))}
              </ol>
            </>
          )}

          <PrintOnly doc={mcqDoc(questions, title, true)} />
          <p className="text-xs text-slate-500">{AI_DISCLAIMER}</p>
        </>
      )}
    </ToolLayout>
  );
}
