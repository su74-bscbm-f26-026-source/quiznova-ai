// Shared building blocks for the AI tool pages (form fields, layout and a generic "result tool").

import { useState, type ReactNode } from "react";
import { Wand2 } from "lucide-react";
import { Alert, Button, Card, Empty, Field, Generating, ModeBadge, PageHeader, Select, TextInput } from "../components/ui";
import { SourceInput } from "../components/SourceInput";
import { DocView, ResultActions } from "../components/DocView";
import type { Doc } from "../lib/doc";
import { useGenerator } from "../lib/hooks";
import type { Difficulty, Level, Params, Task } from "../lib/types";
import type { Sample } from "../data/samples";

export interface Opts {
  subject: string;
  topic: string;
  chapter: string;
  difficulty: Difficulty;
  count: number;
  level: Level;
  answerLength: "Brief" | "Medium" | "Detailed";
  simple: boolean;
  noteLevel: "Simple" | "Balanced" | "Detailed";
}

export const DEFAULT_OPTS: Opts = {
  subject: "", topic: "", chapter: "", difficulty: "Mixed", count: 10, level: "College",
  answerLength: "Medium", simple: false, noteLevel: "Balanced",
};

export type FieldKey = "subject" | "topic" | "chapter" | "difficulty" | "count" | "level" | "answerLength" | "simple" | "noteLevel";

export const toParams = (o: Opts): Params => ({
  subject: o.subject, topic: o.topic, chapter: o.chapter, difficulty: o.difficulty, count: o.count, level: o.level,
  answerLength: o.answerLength, simpleLanguage: o.simple, noteLevel: o.noteLevel,
});

export const docTitle = (o: Opts) => o.topic.trim() || o.subject.trim() || "Study Material";

/** Form fields — each tool chooses which ones to show. */
export function OptionFields({ opts, set, fields, countMax = 30, countLabel = "Number of questions" }: {
  opts: Opts; set: (o: Opts) => void; fields: FieldKey[]; countMax?: number; countLabel?: string;
}) {
  const has = (k: FieldKey) => fields.includes(k);
  const up = <K extends keyof Opts>(k: K, v: Opts[K]) => set({ ...opts, [k]: v });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {has("subject") && (
        <Field label="Subject"><TextInput value={opts.subject} onChange={(e) => up("subject", e.target.value)} placeholder="e.g. Biology" /></Field>
      )}
      {has("topic") && (
        <Field label="Topic"><TextInput value={opts.topic} onChange={(e) => up("topic", e.target.value)} placeholder="e.g. Photosynthesis" /></Field>
      )}
      {has("chapter") && (
        <Field label="Chapter (optional)"><TextInput value={opts.chapter} onChange={(e) => up("chapter", e.target.value)} placeholder="e.g. Chapter 3" /></Field>
      )}
      {has("level") && (
        <Field label="Student level">
          <Select value={opts.level} onChange={(e) => up("level", e.target.value as Level)}>
            <option>School</option><option>College</option><option>University</option>
          </Select>
        </Field>
      )}
      {has("difficulty") && (
        <Field label="Difficulty">
          <Select value={opts.difficulty} onChange={(e) => up("difficulty", e.target.value as Difficulty)}>
            <option>Easy</option><option>Medium</option><option>Hard</option><option>Mixed</option>
          </Select>
        </Field>
      )}
      {has("count") && (
        <Field label={countLabel}>
          <TextInput type="number" min={1} max={countMax} value={opts.count} onChange={(e) => up("count", Math.max(1, Math.min(countMax, Math.floor(Number(e.target.value) || 1))))} />
        </Field>
      )}
      {has("answerLength") && (
        <Field label="Answer length">
          <Select value={opts.answerLength} onChange={(e) => up("answerLength", e.target.value as Opts["answerLength"])}>
            <option>Brief</option><option>Medium</option><option>Detailed</option>
          </Select>
        </Field>
      )}
      {has("noteLevel") && (
        <Field label="Notes level">
          <Select value={opts.noteLevel} onChange={(e) => up("noteLevel", e.target.value as Opts["noteLevel"])}>
            <option value="Simple">Simple Notes</option><option value="Balanced">Balanced Notes</option><option value="Detailed">Detailed Notes</option>
          </Select>
        </Field>
      )}
      {has("simple") && (
        <label className="flex items-center gap-2 self-end rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-navy sm:col-span-2">
          <input type="checkbox" checked={opts.simple} onChange={(e) => up("simple", e.target.checked)} className="h-4 w-4 accent-indigo-700" />
          Use simple language (AI only)
        </label>
      )}
    </div>
  );
}

export function ToolLayout({ icon, title, desc, form, children }: { icon: ReactNode; title: string; desc: string; form: ReactNode; children: ReactNode }) {
  return (
    <div>
      <PageHeader icon={icon} title={title} desc={desc} />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,430px)_minmax(0,1fr)]">
        <div className="space-y-5">{form}</div>
        <div className="min-w-0 space-y-4">{children}</div>
      </div>
    </div>
  );
}

export function checkInput(text: string, o: Opts, needText: boolean): string {
  const hasText = text.trim().length > 0;
  if (needText && !hasText) return "Please paste study material, upload a file, or load a sample first.";
  if (!hasText && !o.topic.trim() && !o.subject.trim()) return "Please enter a subject or topic, or add study material.";
  return "";
}

export const AI_DISCLAIMER = "AI-generated content can contain errors. Please verify important information with your textbook or teacher.";

/* ----------------------------- Generic result tool ----------------------------- */

interface Cfg<T> {
  task: Task;
  icon: ReactNode;
  title: string;
  desc: string;
  fields: FieldKey[];
  needText: boolean;
  defaultCount?: number;
  countMax?: number;
  countLabel?: string;
  button: string;
  buildDoc: (data: T, title: string) => Doc;
}

/** Used by Summary, Notes, Short Questions and Long Questions: form → result document → export. */
export function ResultTool<T>({ cfg }: { cfg: Cfg<T> }) {
  const gen = useGenerator<T>(cfg.task);
  const [opts, setOpts] = useState<Opts>({ ...DEFAULT_OPTS, count: cfg.defaultCount ?? 10 });
  const [text, setText] = useState("");
  const [err, setErr] = useState("");

  const onSample = (s: Sample, topic: string | null) => setOpts((o) => ({ ...o, subject: s.subject, topic: topic ?? "", level: s.level }));

  const run = (regen = false) => {
    const e = checkInput(text, opts, cfg.needText);
    setErr(e);
    if (!e) gen.run(text, toParams(opts), regen);
  };

  const doc = gen.result ? cfg.buildDoc(gen.result.data, docTitle(opts)) : null;

  return (
    <ToolLayout
      icon={cfg.icon}
      title={cfg.title}
      desc={cfg.desc}
      form={
        <>
          <Card className="space-y-4">
            <h2 className="text-lg font-bold text-navy">Options</h2>
            <OptionFields opts={opts} set={setOpts} fields={cfg.fields} countMax={cfg.countMax} countLabel={cfg.countLabel} />
          </Card>
          <Card>
            <SourceInput value={text} onChange={setText} onSample={onSample} label={cfg.needText ? "Study material *" : "Study material (optional)"} />
          </Card>
          {err && <Alert kind="error">{err}</Alert>}
          <Button size="lg" className="w-full" loading={gen.loading} onClick={() => run(false)} icon={<Wand2 className="h-5 w-5" />}>
            {cfg.button}
          </Button>
        </>
      }
    >
      {gen.loading && <Generating />}
      {gen.error && !gen.loading && <Alert kind="error">{gen.error}</Alert>}
      {!gen.loading && !gen.result && !gen.error && <Empty icon={cfg.icon} title="Your result will appear here" text="Add your study material, choose the options and press the button." />}
      {gen.result && doc && !gen.loading && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <ModeBadge mode={gen.result.mode} />
          </div>
          {gen.result.notice && <Alert kind={gen.result.mode === "local" ? "warn" : "info"}>{gen.result.notice}</Alert>}
          <ResultActions doc={doc} onRegenerate={() => run(true)} regenerating={gen.loading} />
          <DocView doc={doc} />
          <p className="text-xs text-slate-500 print:hidden">{AI_DISCLAIMER}</p>
        </>
      )}
    </ToolLayout>
  );
}
