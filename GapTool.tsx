import { useEffect, useMemo, useState } from "react";
import { Check, Lightbulb, RotateCcw, Target, Wand2, X } from "lucide-react";
import { Alert, Button, Card, Empty, Generating, ModeBadge } from "../components/ui";
import { SourceInput } from "../components/SourceInput";
import { PrintOnly, ResultActions } from "../components/DocView";
import { AI_DISCLAIMER, checkInput, DEFAULT_OPTS, docTitle, OptionFields, ToolLayout, toParams, type Opts } from "./toolkit";
import { useGenerator } from "../lib/hooks";
import { letter, type Doc, type Block } from "../lib/doc";
import { safeName } from "../lib/doc";
import type { MCQ } from "../lib/types";

interface TopicStat {
  topic: string;
  total: number;
  wrong: number;
}

/**
 * Knowledge Gap Detector.
 * It only reports weak topics AFTER the student has answered questions — it never
 * guesses weaknesses without evaluating real answers.
 */
export default function GapTool() {
  const gen = useGenerator<MCQ[]>("gap");
  const [opts, setOpts] = useState<Opts>({ ...DEFAULT_OPTS, count: 10 });
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [checked, setChecked] = useState(false);
  const [warn, setWarn] = useState("");

  const qs = gen.result?.data ?? [];

  useEffect(() => {
    setAnswers((gen.result?.data ?? []).map(() => null));
    setChecked(false);
    setWarn("");
  }, [gen.result]);

  const run = (regen = false) => {
    const e = checkInput(text, opts, false);
    setErr(e);
    if (!e) gen.run(text, toParams(opts), regen);
  };

  const report = useMemo(() => {
    if (!checked) return null;
    const correct = qs.filter((q, i) => answers[i] === q.answerIndex).length;
    const map = new Map<string, TopicStat>();
    qs.forEach((q, i) => {
      const topic = q.topic?.trim() || opts.topic.trim() || opts.subject.trim() || "General";
      const s = map.get(topic) ?? { topic, total: 0, wrong: 0 };
      s.total += 1;
      if (answers[i] !== q.answerIndex) s.wrong += 1;
      map.set(topic, s);
    });
    const stats = [...map.values()];
    const weak = stats.filter((s) => s.wrong > 0).sort((a, b) => b.wrong / b.total - a.wrong / a.total);
    const strong = stats.filter((s) => s.wrong === 0);
    const pct = Math.round((correct / qs.length) * 100);
    return { correct, pct, stats, weak, strong };
  }, [checked, qs, answers, opts]);

  const check = () => {
    const unanswered = answers.filter((a) => a === null).length;
    if (unanswered === answers.length) {
      setWarn("Please answer at least one question first. We can only find your weak topics from your real answers.");
      return;
    }
    setWarn(unanswered ? `${unanswered} question(s) were skipped and are counted as incorrect.` : "");
    setChecked(true);
    setTimeout(() => document.getElementById("gap-report")?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  };

  const title = `${docTitle(opts)} — Knowledge Gap Report`;
  const reportDoc: Doc | null = report
    ? (() => {
        const blocks: Block[] = [
          { t: "title", text: title, sub: `Score: ${report.correct}/${qs.length} (${report.pct}%)` },
          { t: "p", text: `Based only on ${qs.length} self-check questions — a small sample, not a full assessment.`, italic: true },
          { t: "h2", text: "Topics to revise" },
          report.weak.length
            ? { t: "ul", items: report.weak.map((w) => `${w.topic} — ${w.wrong} of ${w.total} wrong`) }
            : { t: "p", text: "No incorrect answers in this check." },
          { t: "h2", text: "Question review" },
        ];
        qs.forEach((q, i) => {
          const a = answers[i];
          blocks.push({ t: "q", num: i + 1, text: q.question });
          blocks.push({ t: "kv", label: "Your answer", text: a === null ? "(skipped)" : `(${letter(a)}) ${q.options[a]}` });
          blocks.push({ t: "kv", label: "Correct answer", text: `(${letter(q.answerIndex)}) ${q.options[q.answerIndex]}` });
        });
        return { title, filename: safeName(title), blocks };
      })()
    : null;

  const suggestions = (pct: number, weakCount: number) => {
    const list: string[] = [];
    if (weakCount) list.push("Re-read the study material for the weak topics listed above before moving on.");
    if (pct < 50) list.push("Make short notes or flashcards for the weak topics and test yourself again tomorrow.");
    else if (pct < 80) list.push("You know the basics — focus on the questions you missed and try the check again after revising.");
    else list.push("Great result! Try harder questions or a new topic to keep improving.");
    list.push("Retake this self-check after revision to see whether your score improves.");
    return list;
  };

  return (
    <ToolLayout
      icon={<Target className="h-7 w-7" />}
      title="Knowledge Gap Detector"
      desc="Take a short self-assessment. After you answer, we check your answers and show which topics need more revision."
      form={
        <>
          <Card className="space-y-4">
            <h2 className="text-lg font-bold text-navy">Options</h2>
            <OptionFields opts={opts} set={setOpts} fields={["subject", "topic", "difficulty", "count"]} countMax={20} />
          </Card>
          <Card>
            <SourceInput value={text} onChange={setText} label="Study material (optional)" onSample={(s, t) => setOpts((o) => ({ ...o, subject: s.subject, topic: t ?? "" }))} />
          </Card>
          <Alert kind="info">
            <b>How it works:</b> we create questions, <b>you answer them</b>, and only then we identify weak topics from your wrong answers. Nothing is guessed in advance.
          </Alert>
          {err && <Alert kind="error">{err}</Alert>}
          <Button size="lg" className="w-full" loading={gen.loading} onClick={() => run(false)} icon={<Wand2 className="h-5 w-5" />}>
            Create Self-Assessment
          </Button>
        </>
      }
    >
      {gen.loading && <Generating label="Preparing your self-check…" />}
      {gen.error && !gen.loading && <Alert kind="error">{gen.error}</Alert>}
      {!gen.loading && !gen.result && !gen.error && <Empty icon={<Target className="h-7 w-7" />} title="Your self-check will appear here" text="Choose a topic or load a sample, then create the assessment and answer the questions." />}

      {gen.result && !gen.loading && qs.length > 0 && (
        <>
          <ModeBadge mode={gen.result.mode} />
          {gen.result.notice && <Alert kind={gen.result.mode === "local" ? "warn" : "info"}>{gen.result.notice}</Alert>}

          <ol className="space-y-4">
            {qs.map((q, i) => {
              const a = answers[i];
              return (
                <Card key={i}>
                  <p className="font-bold text-navy">
                    {i + 1}. {q.question}
                  </p>
                  {q.topic && <span className="mt-1 inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-brand">{q.topic}</span>}
                  <div className="mt-3 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={`Question ${i + 1} options`}>
                    {q.options.map((o, n) => {
                      let cls = "border-slate-300 hover:border-brand";
                      if (checked) {
                        if (n === q.answerIndex) cls = "border-emerald-500 bg-emerald-50";
                        else if (a === n) cls = "border-red-400 bg-red-50";
                        else cls = "border-slate-200 opacity-70";
                      } else if (a === n) cls = "border-brand bg-indigo-50";
                      return (
                        <button
                          key={n}
                          role="radio"
                          aria-checked={a === n}
                          disabled={checked}
                          onClick={() => setAnswers((x) => x.map((v, k) => (k === i ? n : v)))}
                          className={`flex items-start gap-2 rounded-xl border-2 px-3 py-2.5 text-left text-sm font-medium text-navy transition ${cls}`}
                        >
                          <span className="font-mono text-xs font-bold">{letter(n)}</span>
                          <span className="flex-1">{o}</span>
                          {checked && n === q.answerIndex && <Check className="h-4 w-4 shrink-0 text-emerald-600" />}
                          {checked && a === n && n !== q.answerIndex && <X className="h-4 w-4 shrink-0 text-red-600" />}
                        </button>
                      );
                    })}
                  </div>
                  {checked && a !== q.answerIndex && q.explanation && (
                    <p className="mt-3 text-sm text-slate-600"><b className="text-navy">Explanation: </b>{q.explanation}</p>
                  )}
                </Card>
              );
            })}
          </ol>

          {!checked ? (
            <div className="space-y-3">
              {warn && <Alert kind="warn">{warn}</Alert>}
              <Button size="lg" variant="success" className="w-full" onClick={check}>
                Check my answers ({answers.filter((a) => a !== null).length}/{qs.length} answered)
              </Button>
            </div>
          ) : (
            report && (
              <div id="gap-report" className="scroll-mt-24 space-y-4">
                {warn && <Alert kind="warn">{warn}</Alert>}
                <Card className="rise-in">
                  <h3 className="text-xl font-extrabold text-navy">
                    Your result: {report.correct} / {qs.length} ({report.pct}%)
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">Based only on these {qs.length} questions — a small sample, not a full assessment of your knowledge.</p>

                  <h4 className="mt-5 font-bold text-navy">Topics that need revision</h4>
                  {report.weak.length ? (
                    <ul className="mt-2 space-y-2">
                      {report.weak.map((w) => (
                        <li key={w.topic} className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm">
                          <div className="flex items-center justify-between gap-2">
                            <b className="text-red-900">{w.topic}</b>
                            <span className="font-mono text-xs">{w.total - w.wrong}/{w.total} correct</span>
                          </div>
                          <div className="mt-2 h-2 overflow-hidden rounded-full bg-red-100">
                            <div className="h-full bg-red-400" style={{ width: `${(w.wrong / w.total) * 100}%` }} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <Alert kind="success" className="mt-2">You answered every question correctly — no weak topics found in this check!</Alert>
                  )}

                  {report.strong.length > 0 && (
                    <>
                      <h4 className="mt-5 font-bold text-navy">Topics you answered correctly</h4>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {report.strong.map((s) => (
                          <span key={s.topic} className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">{s.topic}</span>
                        ))}
                      </div>
                    </>
                  )}

                  <h4 className="mt-5 flex items-center gap-2 font-bold text-navy"><Lightbulb className="h-4 w-4 text-amber-500" /> Improvement suggestions</h4>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                    {suggestions(report.pct, report.weak.length).map((s) => <li key={s}>{s}</li>)}
                  </ul>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button variant="secondary" size="sm" icon={<RotateCcw className="h-4 w-4" />} onClick={() => { setAnswers(qs.map(() => null)); setChecked(false); setWarn(""); }}>
                      Retake the same questions
                    </Button>
                    <Button variant="accent" size="sm" onClick={() => run(true)}>New questions</Button>
                  </div>
                </Card>
                {reportDoc && (
                  <>
                    <ResultActions doc={reportDoc} />
                    <PrintOnly doc={reportDoc} />
                  </>
                )}
              </div>
            )
          )}
          <p className="text-xs text-slate-500">{AI_DISCLAIMER}</p>
        </>
      )}
    </ToolLayout>
  );
}
