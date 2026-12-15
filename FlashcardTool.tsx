import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Layers, RotateCcw, Shuffle, Wand2 } from "lucide-react";
import { Alert, Button, Card, Empty, Generating, ModeBadge } from "../components/ui";
import { SourceInput } from "../components/SourceInput";
import { PrintOnly, ResultActions } from "../components/DocView";
import { AI_DISCLAIMER, checkInput, DEFAULT_OPTS, docTitle, OptionFields, ToolLayout, toParams, type Opts } from "./toolkit";
import { useGenerator } from "../lib/hooks";
import { flashcardsDoc } from "../lib/docBuilders";
import type { Flashcard } from "../lib/types";

export default function FlashcardTool() {
  const gen = useGenerator<Flashcard[]>("flashcards");
  const [opts, setOpts] = useState<Opts>(DEFAULT_OPTS);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (gen.result) {
      setCards(gen.result.data);
      setI(0);
      setFlipped(false);
    }
  }, [gen.result]);

  const go = (n: number) => {
    setFlipped(false);
    setI((v) => Math.max(0, Math.min(cards.length - 1, v + n)));
  };

  // Keyboard shortcuts: ← → to move, Space to flip
  useEffect(() => {
    if (!cards.length) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(tag)) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === " ") {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const run = (regen = false) => {
    const e = checkInput(text, opts, false);
    setErr(e);
    if (!e) gen.run(text, toParams(opts), regen);
  };

  const card = cards[i];
  const title = `${docTitle(opts)} — Flashcards`;

  return (
    <ToolLayout
      icon={<Layers className="h-7 w-7" />}
      title="Flashcards"
      desc="Turn your study text or a sample topic into flip cards. Question on the front, answer on the back."
      form={
        <>
          <Card className="space-y-4">
            <h2 className="text-lg font-bold text-navy">Options</h2>
            <OptionFields opts={opts} set={setOpts} fields={["subject", "topic", "count"]} countLabel="Number of cards" countMax={40} />
          </Card>
          <Card>
            <SourceInput value={text} onChange={setText} label="Study text (optional)" onSample={(s, t) => setOpts((o) => ({ ...o, subject: s.subject, topic: t ?? "" }))} />
          </Card>
          {err && <Alert kind="error">{err}</Alert>}
          <Button size="lg" className="w-full" loading={gen.loading} onClick={() => run(false)} icon={<Wand2 className="h-5 w-5" />}>
            Generate Flashcards
          </Button>
        </>
      }
    >
      {gen.loading && <Generating label="Creating flashcards…" />}
      {gen.error && !gen.loading && <Alert kind="error">{gen.error}</Alert>}
      {!gen.loading && !gen.result && !gen.error && <Empty icon={<Layers className="h-7 w-7" />} title="Your flashcards will appear here" text="Paste text or load a sample topic, then generate your deck." />}

      {gen.result && !gen.loading && card && (
        <>
          <ModeBadge mode={gen.result.mode} />
          {gen.result.notice && <Alert kind={gen.result.mode === "local" ? "warn" : "info"}>{gen.result.notice}</Alert>}

          <Card>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-semibold text-navy">
                Card {i + 1} of {cards.length}
              </span>
              <span className="font-mono text-xs text-slate-500">{Math.round(((i + 1) / cards.length) * 100)}%</span>
            </div>
            <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={cards.length}>
              <div className="h-full rounded-full bg-gradient-to-r from-brand to-mint transition-all" style={{ width: `${((i + 1) / cards.length) * 100}%` }} />
            </div>

            <div className="flip-scene">
              <button
                onClick={() => setFlipped((f) => !f)}
                aria-label={flipped ? "Showing answer. Click to show question" : "Showing question. Click to show answer"}
                className={`flip-card relative block h-72 w-full cursor-pointer text-left ${flipped ? "is-flipped" : ""}`}
              >
                <div className="flip-face absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-navy via-brand to-aqua p-8 text-center text-white shadow-xl">
                  <span className="mb-3 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest">Question</span>
                  <p className="text-xl font-bold leading-snug sm:text-2xl">{card.front}</p>
                  <span className="absolute bottom-4 text-xs text-slate-200">Click or press Space to flip</span>
                </div>
                <div className="flip-face flip-back absolute inset-0 flex flex-col items-center justify-center overflow-auto rounded-2xl border-2 border-mint bg-white p-8 text-center shadow-xl">
                  <span className="mb-3 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-emerald-700">Answer</span>
                  <p className="text-lg font-semibold leading-snug text-navy sm:text-xl">{card.back}</p>
                </div>
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
              <Button variant="secondary" size="sm" onClick={() => go(-1)} disabled={i === 0} icon={<ChevronLeft className="h-4 w-4" />}>
                Previous
              </Button>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => { setI(0); setFlipped(false); }} icon={<RotateCcw className="h-4 w-4" />}>
                  Restart
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setCards((c) => [...c].sort(() => Math.random() - 0.5)); setI(0); setFlipped(false); }}
                  icon={<Shuffle className="h-4 w-4" />}
                >
                  Shuffle
                </Button>
              </div>
              <Button size="sm" onClick={() => go(1)} disabled={i === cards.length - 1} icon={<ChevronRight className="h-4 w-4" />}>
                Next
              </Button>
            </div>
            {i === cards.length - 1 && <Alert kind="success" className="mt-4">You reached the last card. Press Restart to go again.</Alert>}
          </Card>

          <ResultActions doc={flashcardsDoc(cards, title)} onRegenerate={() => run(true)} regenerating={gen.loading} />
          <PrintOnly doc={flashcardsDoc(cards, title)} />
          <p className="text-xs text-slate-500">{AI_DISCLAIMER}</p>
        </>
      )}
    </ToolLayout>
  );
}
