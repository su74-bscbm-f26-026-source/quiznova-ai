import { useEffect, useMemo, useState } from "react";
import { GraduationCap, Wand2 } from "lucide-react";
import { Alert, Button, Card, Empty, Field, Generating, ModeBadge, PageHeader, Select, TextInput } from "../components/ui";
import { SourceInput } from "../components/SourceInput";
import { DocView, ResultActions } from "../components/DocView";
import { SAMPLES, sampleText, type Sample } from "../data/samples";
import { useGenerator } from "../lib/hooks";
import { allocateMarks, MARK_OPTIONS, suggestCounts, sum } from "../lib/marks";
import { paperDoc, type PaperInfo } from "../lib/docBuilders";
import type { Difficulty, Level, PaperResult } from "../lib/types";

const STYLES = [
  "University Test", "Midterm Examination", "Final Examination", "College Examination", "School Examination",
  "Academy Test", "Class Quiz", "Practice Paper", "Other / Custom",
];
const DEFAULT_MARKS = 50;

export default function PaperGenerator({ sampleId }: { sampleId?: string | null }) {
  const gen = useGenerator<PaperResult>("paper");

  // Paper information
  const [institution, setInstitution] = useState("");
  const [style, setStyle] = useState(STYLES[0]);
  const [customStyle, setCustomStyle] = useState("");
  const [subject, setSubject] = useState("");
  const [title, setTitle] = useState("");
  const [classSem, setClassSem] = useState("");
  const [topics, setTopics] = useState("");
  const [marksChoice, setMarksChoice] = useState<string>(String(DEFAULT_MARKS));
  const [customMarks, setCustomMarks] = useState("25");
  const [duration, setDuration] = useState("2 Hours");
  const [difficulty, setDifficulty] = useState<Difficulty>("Mixed");
  const [level, setLevel] = useState<Level>("University");
  const [counts, setCounts] = useState(suggestCounts(DEFAULT_MARKS));
  const [text, setText] = useState("");
  const [withKey, setWithKey] = useState(false);
  const [formError, setFormError] = useState("");

  // What the result was generated with (so the preview does not change while editing the form)
  const [info, setInfo] = useState<PaperInfo | null>(null);

  const totalMarks = marksChoice === "custom" ? Math.round(Number(customMarks)) || 0 : Number(marksChoice);

  const applySample = (s: Sample, topic: string | null) => {
    setSubject(s.subject);
    setTitle(topic ? `${s.subject}: ${topic}` : s.title);
    setClassSem(s.classOrSemester);
    setLevel(s.level);
    setTopics(topic ?? s.topics.map((t) => t.name).join(", "));
  };

  // Load a sample coming from the homepage (#/paper?sample=cs)
  useEffect(() => {
    const s = SAMPLES.find((x) => x.id === sampleId);
    if (s) {
      applySample(s, null);
      setText(sampleText(s));
    }
  }, [sampleId]);

  const changeMarks = (v: string) => {
    setMarksChoice(v);
    if (v !== "custom") setCounts(suggestCounts(Number(v)));
  };

  // Live marks check so the teacher sees the problem before generating
  const planCheck = useMemo(() => allocateMarks(totalMarks, counts.mcq, counts.short, counts.long), [totalMarks, counts]);
  const planError = typeof planCheck === "string" ? planCheck : "";

  const effectiveStyle = style === "Other / Custom" ? customStyle.trim() || "Custom Paper" : style;

  const generate = async (regen = false) => {
    setFormError("");
    if (!subject.trim()) return setFormError("Please enter a subject name.");
    if (planError) return setFormError(planError);
    const r = await gen.run(text, {
      subject, topic: topics, level, difficulty, paperStyle: effectiveStyle, totalMarks,
      mcqCount: counts.mcq, shortCount: counts.short, longCount: counts.long,
    }, regen);
    if (r) {
      setInfo({ institution, style: effectiveStyle, title: title.trim() || `${subject} Paper`, subject, classSem, totalMarks, duration, difficulty, topics });
      setTimeout(() => document.getElementById("paper-result")?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    }
  };

  // Build the final paper. Marks are computed from the number of questions actually returned,
  // so the total ALWAYS equals the selected total marks.
  const built = useMemo(() => {
    if (!gen.result || !info) return null;
    const p = gen.result.data;
    const plan = allocateMarks(info.totalMarks, p.mcqs.length, p.shorts.length, p.longs.length);
    if (typeof plan === "string") return { error: plan };
    return { plan, doc: paperDoc(p, info, plan, withKey), grand: sum(plan.mcq) + sum(plan.short) + sum(plan.long) };
  }, [gen.result, info, withKey]);

  const num = (k: "mcq" | "short" | "long", v: string) => setCounts((c) => ({ ...c, [k]: Math.max(0, Math.min(60, Math.floor(Number(v) || 0))) }));

  return (
    <div>
      <PageHeader
        icon={<GraduationCap className="h-7 w-7" />}
        title="AI Exam Paper Generator"
        desc="Create a professional examination paper with MCQs, short and long questions. Marks always add up to your selected total."
      />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        {/* ------------------------------ Form ------------------------------ */}
        <div className="space-y-5">
          <Card className="space-y-4">
            <h2 className="text-lg font-bold text-navy">1. Paper information</h2>
            <Field label="Institution name (optional)" hint="Leave empty to print a placeholder.">
              <TextInput value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder="e.g. City College of Science" />
            </Field>
            <Field label="Paper style">
              <Select value={style} onChange={(e) => setStyle(e.target.value)}>
                {STYLES.map((s) => <option key={s}>{s}</option>)}
              </Select>
            </Field>
            {style === "Other / Custom" && (
              <Field label="Your own paper style">
                <TextInput value={customStyle} onChange={(e) => setCustomStyle(e.target.value)} placeholder="e.g. Monthly Assessment" />
              </Field>
            )}
            <Field label="Subject name *">
              <TextInput value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Computer Science" required />
            </Field>
            <Field label="Paper title">
              <TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Midterm Paper — Chapters 1 to 4" />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Class or semester">
                <TextInput value={classSem} onChange={(e) => setClassSem(e.target.value)} placeholder="e.g. Semester 1" />
              </Field>
              <Field label="Student level">
                <Select value={level} onChange={(e) => setLevel(e.target.value as Level)}>
                  <option>School</option><option>College</option><option>University</option>
                </Select>
              </Field>
            </div>
            <Field label="Topics or chapters" hint="Separate with commas.">
              <TextInput value={topics} onChange={(e) => setTopics(e.target.value)} placeholder="e.g. CPU and Memory, Operating Systems" />
            </Field>
          </Card>

          <Card className="space-y-4">
            <h2 className="text-lg font-bold text-navy">2. Marks, time &amp; questions</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Total marks">
                <Select value={marksChoice} onChange={(e) => changeMarks(e.target.value)}>
                  {MARK_OPTIONS.map((m) => <option key={m} value={m}>{m} marks</option>)}
                  <option value="custom">Custom marks</option>
                </Select>
              </Field>
              {marksChoice === "custom" ? (
                <Field label="Custom total marks">
                  <TextInput type="number" min={5} max={500} value={customMarks} onChange={(e) => { setCustomMarks(e.target.value); const n = Math.round(Number(e.target.value)); if (n >= 5) setCounts(suggestCounts(n)); }} />
                </Field>
              ) : (
                <Field label="Examination duration">
                  <TextInput value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="2 Hours" />
                </Field>
              )}
            </div>
            {marksChoice === "custom" && (
              <Field label="Examination duration">
                <TextInput value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="2 Hours" />
              </Field>
            )}
            <Field label="Difficulty level">
              <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)}>
                <option>Easy</option><option>Medium</option><option>Hard</option><option>Mixed</option>
              </Select>
            </Field>
            <div className="grid grid-cols-3 gap-3">
              <Field label="MCQs"><TextInput type="number" min={0} value={counts.mcq} onChange={(e) => num("mcq", e.target.value)} /></Field>
              <Field label="Short"><TextInput type="number" min={0} value={counts.short} onChange={(e) => num("short", e.target.value)} /></Field>
              <Field label="Long"><TextInput type="number" min={0} value={counts.long} onChange={(e) => num("long", e.target.value)} /></Field>
            </div>
            <div className="flex items-center justify-between gap-2">
              <Button variant="ghost" size="sm" onClick={() => setCounts(suggestCounts(totalMarks))}>Auto-balance counts</Button>
            </div>
            {planError ? (
              <Alert kind="error">{planError}</Alert>
            ) : (
              typeof planCheck !== "string" && (
                <Alert kind="success">
                  <b>Marks plan:</b> MCQs {sum(planCheck.mcq)} + Short {sum(planCheck.short)} + Long {sum(planCheck.long)} = <b>{totalMarks}</b> marks.
                </Alert>
              )
            )}
          </Card>

          <Card className="space-y-4">
            <h2 className="text-lg font-bold text-navy">3. Study material (optional)</h2>
            <p className="-mt-2 text-sm text-ink">Questions are based on this material. Load a sample to auto-fill the subject, title and content.</p>
            <SourceInput value={text} onChange={setText} rows={6} onSample={applySample} placeholder="Paste chapter text here, or load a sample…" />
          </Card>

          {formError && <Alert kind="error">{formError}</Alert>}
          <Button size="lg" className="w-full" loading={gen.loading} onClick={() => generate(false)} icon={<Wand2 className="h-5 w-5" />}>
            Generate Exam Paper
          </Button>
        </div>

        {/* ------------------------------ Result ------------------------------ */}
        <div id="paper-result" className="min-w-0 scroll-mt-24 space-y-4">
          {gen.loading && !gen.result && <Generating label="Writing your examination paper…" />}
          {gen.error && <Alert kind="error">{gen.error}</Alert>}
          {!gen.loading && !gen.result && !gen.error && (
            <Empty icon={<GraduationCap className="h-7 w-7" />} title="Your paper will appear here" text="Fill in the subject, choose marks and press “Generate Exam Paper”. Try a sample from the study-material box for an instant demo." />
          )}
          {gen.result && info && built && (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <ModeBadge mode={gen.result.mode} />
                {"grand" in built && (
                  <span className="rounded-full bg-indigo-100 px-3 py-1 font-mono text-xs font-bold text-brand">
                    Total = {built.grand} / {info.totalMarks} marks ✓
                  </span>
                )}
              </div>
              {gen.result.notice && <Alert kind={gen.result.mode === "local" ? "warn" : "info"}>{gen.result.notice}</Alert>}
              {"error" in built ? (
                <Alert kind="error">{built.error}</Alert>
              ) : (
                <>
                  <label className="flex items-center gap-2 text-sm font-semibold text-navy print:hidden">
                    <input type="checkbox" checked={withKey} onChange={(e) => setWithKey(e.target.checked)} className="h-4 w-4 accent-indigo-700" />
                    Include answer key (teacher copy) in preview, print and downloads
                  </label>
                  <ResultActions doc={built.doc} onRegenerate={() => generate(true)} regenerating={gen.loading} />
                  <Alert kind="warn" className="print:hidden">
                    Teachers should review every question and answer before giving this paper to students. AI-generated content can contain mistakes.
                  </Alert>
                  <DocView doc={built.doc} />
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
