import { ArrowRight, BookOpen, Building2, GraduationCap, Laptop, Presentation, School, ShieldCheck, Sparkles, Upload, UserRound, FileDown, Users } from "lucide-react";
import { TOOLS } from "../data/tools";
import { SAMPLES } from "../data/samples";
import { ToolIcon } from "../components/icons";

const AUDIENCE = [
  { icon: School, label: "School students", text: "Class quizzes, practice papers and simple notes." },
  { icon: BookOpen, label: "College students", text: "Chapter summaries and exam preparation." },
  { icon: GraduationCap, label: "University students", text: "Midterm and final revision with detailed questions." },
  { icon: Presentation, label: "Teachers", text: "Create balanced papers in minutes and export to Word." },
  { icon: Building2, label: "Academy instructors", text: "Class tests and quizzes with shareable links." },
  { icon: Laptop, label: "Independent learners", text: "Study any topic at your own pace." },
];

export default function Home({ aiLive }: { aiLive: boolean | null }) {
  return (
    <div>
      {/* Hero */}
      <section className="aurora-bg relative overflow-hidden text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rise-in">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-100 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-mint" /> Smart Study &amp; Examination Platform
            </span>
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Learn Smarter. <span className="bg-gradient-to-r from-cyan-300 to-mint bg-clip-text text-transparent">Prepare Better.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Welcome to QuizNova AI, your smart learning and examination assistant. Generate practice papers, create MCQs, summarize study material and prepare for
              your examinations with the power of Artificial Intelligence.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#/tools/mcq" className="inline-flex items-center gap-2 rounded-xl bg-mint px-6 py-3.5 font-bold text-navy shadow-lg shadow-emerald-900/30 transition hover:-translate-y-0.5 hover:bg-emerald-300">
                Start Learning <ArrowRight className="h-4 w-4" />
              </a>
              <a href="#/paper" className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3.5 font-bold text-white shadow-lg shadow-indigo-900/40 ring-1 ring-white/20 transition hover:-translate-y-0.5 hover:bg-indigo-700">
                Generate Exam Paper
              </a>
              <a
                href="#/"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("tools")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 font-bold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/20">
                Explore AI Tools
              </a>
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm text-slate-300">
              <ShieldCheck className="h-4 w-4 text-mint" /> No account, no password — open the site and start.
            </p>
          </div>

          {/* Decorative preview card */}
          <div className="rise-in hidden lg:block" style={{ animationDelay: "0.15s" }} aria-hidden>
            <div className="relative mx-auto max-w-sm rotate-2 rounded-3xl bg-white p-6 text-navy shadow-2xl shadow-black/40">
              <div className="mb-3 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-aqua">
                <span>Midterm Examination</span>
                <span className="font-mono">50 marks</span>
              </div>
              <p className="font-bold">Q1. Which part of a computer is called its brain?</p>
              <div className="mt-3 space-y-2 text-sm">
                {["Monitor", "CPU", "Keyboard", "Printer"].map((o, i) => (
                  <div key={o} className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${i === 1 ? "border-emerald-400 bg-emerald-50 font-semibold" : "border-slate-200"}`}>
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-slate-100 font-mono text-[10px]">{"ABCD"[i]}</span> {o}
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-2">
                <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-brand">Word</span>
                <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-bold text-aqua">PDF</span>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">Answer key</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Honest status */}
      {aiLive === false && (
        <div className="border-b border-amber-200 bg-amber-50">
          <p className="mx-auto max-w-6xl px-4 py-3 text-sm text-amber-900 sm:px-6">
            <b>Heads-up:</b> the live Gemini AI service is not connected on this deployment, so tools use the <b>offline local engine</b> (rule-based, works only
            from your pasted text or the built-in samples). Results are always labelled so you know which one made them.
          </p>
        </div>
      )}

      {/* Introduction */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-navy">One study desk for every learner</h2>
          <p className="mt-3 text-ink">
            QuizNova AI is a free educational platform that supports the whole classroom — students who want to practise and teachers who need quick, well-balanced
            examination papers.
          </p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AUDIENCE.map(({ icon: Icon, label, text }) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-aqua text-white">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-navy">{label}</h3>
              <p className="mt-1 text-sm text-ink">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="tools" className="scroll-mt-20 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-navy">Everything you need to prepare</h2>
            <p className="mt-3 text-ink">Nine tools, one click away. Every card opens a working tool.</p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.map((t) => (
              <a
                key={t.id}
                href={t.href}
                className="group flex flex-col rounded-2xl border border-slate-200 bg-ice p-6 transition duration-300 hover:-translate-y-1.5 hover:border-brand/40 hover:bg-white hover:shadow-xl hover:shadow-indigo-900/10"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-navy via-brand to-aqua text-white shadow-md">
                  <ToolIcon id={t.id} className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-navy">{t.name}</h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-ink">{t.desc}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand">
                  {t.action} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Samples + uploads */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl bg-white p-7 ring-1 ring-slate-200">
            <h2 className="text-2xl font-extrabold text-navy">Ready-made sample papers</h2>
            <p className="mt-2 text-sm text-ink">Pick a sample and its subject, title and study content load straight into the paper generator.</p>
            <div className="mt-5 space-y-3">
              {SAMPLES.map((s) => (
                <a key={s.id} href={`#/paper?sample=${s.id}`} className="flex items-center gap-4 rounded-2xl border border-slate-200 p-4 transition hover:border-brand hover:bg-indigo-50/50">
                  <span className="text-3xl">{s.emoji}</span>
                  <span className="flex-1">
                    <span className="block font-bold text-navy">{s.subject}</span>
                    <span className="block text-xs text-ink">{s.topics.length} topics: {s.topics.slice(0, 3).map((t) => t.name).join(", ")}…</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-brand" />
                </a>
              ))}
            </div>
          </div>
          <div className="rounded-3xl bg-gradient-to-br from-navy via-brand to-aqua p-7 text-white">
            <h2 className="text-2xl font-extrabold">Bring your own material</h2>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex gap-3"><Upload className="mt-0.5 h-5 w-5 shrink-0 text-mint" /><span><b>Upload PDF, DOCX or TXT.</b> PDFs support page-range selection; scanned PDFs are detected and explained.</span></li>
              <li className="flex gap-3"><FileDown className="mt-0.5 h-5 w-5 shrink-0 text-mint" /><span><b>Download as Word (.docx), TXT or PDF</b> and print clean papers, notes and quizzes.</span></li>
              <li className="flex gap-3"><Users className="mt-0.5 h-5 w-5 shrink-0 text-mint" /><span><b>Share quiz links</b> with students — they answer on their own device, no login.</span></li>
              <li className="flex gap-3"><UserRound className="mt-0.5 h-5 w-5 shrink-0 text-mint" /><span><b>Private by design:</b> no accounts, activity stays in your browser.</span></li>
            </ul>
            <a href="#/terms" className="mt-6 inline-block rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold ring-1 ring-white/30 transition hover:bg-white/25">
              Read the Terms &amp; Conditions
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
