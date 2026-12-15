import { useEffect, useState } from "react";
import { ChevronDown, Cpu, Menu, ShieldCheck, Sparkles, X } from "lucide-react";
import { Logo } from "./Logo";
import { TOOLS } from "../data/tools";
import { ToolIcon } from "./icons";

export function Header({ path, aiLive }: { path: string; aiLive: boolean | null }) {
  const [open, setOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
    setToolsOpen(false);
  }, [path]);

  const link = (href: string, label: string, active: boolean) => (
    <a
      href={href}
      className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${active ? "bg-indigo-50 text-brand" : "text-navy hover:bg-slate-100"}`}
    >
      {label}
    </a>
  );

  return (
    <>
      {/* Welcome strip */}
      <div className="bg-navy text-slate-200 print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-5 gap-y-1 px-4 py-2 text-xs sm:text-[13px]">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-mint" /> Welcome to QuizNova AI — free for every student and teacher
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-mint" /> No login • No registration
          </span>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-semibold ${aiLive ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-200"}`}>
            <Cpu className="h-3.5 w-3.5" /> {aiLive === null ? "Checking AI…" : aiLive ? "Live AI connected" : "Live AI not connected — offline local mode"}
          </span>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <a href="#/" aria-label="QuizNova AI home">
            <Logo />
          </a>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {link("#/", "Home", path === "/")}
            {link("#/paper", "Exam Paper", path === "/paper")}
            <div className="relative" onMouseLeave={() => setToolsOpen(false)}>
              <button
                onClick={() => setToolsOpen((v) => !v)}
                onMouseEnter={() => setToolsOpen(true)}
                aria-expanded={toolsOpen}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${path.startsWith("/tools") ? "bg-indigo-50 text-brand" : "text-navy hover:bg-slate-100"}`}
              >
                AI Tools <ChevronDown className={`h-4 w-4 transition ${toolsOpen ? "rotate-180" : ""}`} />
              </button>
              {toolsOpen && (
                <div className="absolute right-0 top-full w-72 pt-2">
                  <div className="rise-in rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                    {TOOLS.filter((t) => !["paper", "dashboard"].includes(t.id)).map((t) => (
                      <a key={t.id} href={t.href} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-navy hover:bg-indigo-50">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-brand">
                          <ToolIcon id={t.id} className="h-4 w-4" />
                        </span>
                        {t.name}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {link("#/dashboard", "Dashboard", path === "/dashboard")}
            {link("#/about", "About", path === "/about")}
            {link("#/terms", "Terms", path === "/terms")}
          </nav>

          <div className="hidden lg:block">
            <a href="#/paper" className="rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-900/20 transition hover:-translate-y-0.5 hover:bg-indigo-800">
              Generate Exam Paper
            </a>
          </div>

          <button className="rounded-lg p-2 text-navy hover:bg-slate-100 lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {open && (
          <nav className="rise-in border-t border-slate-200 bg-white px-4 pb-4 lg:hidden" aria-label="Mobile">
            <div className="grid gap-1 pt-3">
              {[
                ["#/", "Home"],
                ["#/paper", "Exam Paper Generator"],
                ...TOOLS.filter((t) => !["paper", "dashboard"].includes(t.id)).map((t) => [t.href, t.name]),
                ["#/dashboard", "Study Dashboard"],
                ["#/about", "About Project"],
                ["#/terms", "Terms & Conditions"],
                ["#/privacy", "Privacy Policy"],
              ].map(([h, l]) => (
                <a key={h} href={h} className="rounded-lg px-3 py-2.5 text-sm font-semibold text-navy hover:bg-indigo-50">
                  {l}
                </a>
              ))}
            </div>
          </nav>
        )}
      </header>
    </>
  );
}

export function Footer() {
  return (
    <footer className="aurora-bg mt-16 text-slate-300 print:hidden">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light size={46} />
          <p className="mt-4 max-w-md text-sm leading-relaxed">
            QuizNova AI is a Smart Study &amp; Examination Platform. Generate practice papers, create MCQs, summarise study material and prepare for exams —
            free, with no account needed. It is an educational student project, not an official examination authority.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">Features</h4>
          <ul className="space-y-2 text-sm">
            {TOOLS.map((t) => (
              <li key={t.id}>
                <a href={t.href} className="transition hover:text-mint">
                  {t.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">Project</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#/terms" className="transition hover:text-mint">Terms &amp; Conditions</a></li>
            <li><a href="#/privacy" className="transition hover:text-mint">Privacy Policy</a></li>
            <li><a href="#/about" className="transition hover:text-mint">About Project</a></li>
          </ul>
          <h4 className="mb-2 mt-6 text-sm font-bold uppercase tracking-wider text-white">Project Authors</h4>
          <p className="text-sm">M. Faizan</p>
          <p className="text-sm">M. Abdullah</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs sm:text-sm">
        <p className="font-semibold text-white">QUIZNOVA AI — Learn Smarter. Prepare Better.</p>
        <p className="mt-1">A Smart Study &amp; Examination Platform</p>
        <p className="mt-1 text-mint">Developed by M. Faizan &amp; M. Abdullah.</p>
      </div>
    </footer>
  );
}
