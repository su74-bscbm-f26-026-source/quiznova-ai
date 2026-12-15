import type { ButtonHTMLAttributes, ReactNode } from "react";
import { AlertCircle, CheckCircle2, Cpu, Info, Loader2, Sparkles } from "lucide-react";
import { cn } from "../utils/cn";
import type { Mode } from "../lib/types";

/* ------------------------------- Buttons ------------------------------- */

type Variant = "primary" | "secondary" | "accent" | "ghost" | "success" | "dark";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-indigo-800 shadow-md shadow-indigo-900/20 focus-visible:outline-brand",
  secondary: "bg-white text-navy border border-slate-300 hover:border-brand hover:text-brand",
  accent: "bg-aqua text-white hover:bg-cyan-700 shadow-md shadow-cyan-900/20",
  ghost: "text-ink hover:bg-slate-100",
  success: "bg-mint text-navy hover:bg-emerald-400",
  dark: "bg-white/10 text-white border border-white/25 hover:bg-white/20 backdrop-blur",
};

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({ variant = "primary", size = "md", loading, icon, className, children, disabled, ...rest }: BtnProps) {
  const sizes = { sm: "px-3 py-1.5 text-sm gap-1.5", md: "px-4 py-2.5 text-sm gap-2", lg: "px-6 py-3.5 text-base gap-2" };
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center rounded-xl font-semibold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0",
        VARIANTS[variant],
        sizes[size],
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
}

/* -------------------------------- Layout -------------------------------- */

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6", className)}>{children}</div>;
}

export function PageHeader({ icon, title, desc }: { icon: ReactNode; title: string; desc: string }) {
  return (
    <div className="aurora-bg text-white">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-mint ring-1 ring-white/20">{icon}</div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-200 sm:text-base">{desc}</p>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- Forms ---------------------------------- */

const inputCls =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy placeholder:text-slate-400 transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25";

export function Field({ label, hint, children, htmlFor }: { label: string; hint?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <label className="block" htmlFor={htmlFor}>
      <span className="mb-1.5 block text-sm font-semibold text-navy">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputCls, props.className)} />;
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn(inputCls, "resize-y", props.className)} />;
}

export function Select({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={cn(inputCls, "pr-8", props.className)}>
      {children}
    </select>
  );
}

/* ------------------------------ Status messages ------------------------------ */

export function Alert({ kind = "info", children, className }: { kind?: "info" | "success" | "error" | "warn"; children: ReactNode; className?: string }) {
  const map = {
    info: { cls: "border-cyan-200 bg-cyan-50 text-cyan-900", icon: <Info className="h-5 w-5 shrink-0 text-aqua" /> },
    success: { cls: "border-emerald-200 bg-emerald-50 text-emerald-900", icon: <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" /> },
    error: { cls: "border-red-200 bg-red-50 text-red-900", icon: <AlertCircle className="h-5 w-5 shrink-0 text-red-600" /> },
    warn: { cls: "border-amber-200 bg-amber-50 text-amber-900", icon: <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" /> },
  }[kind];
  return (
    <div role={kind === "error" ? "alert" : "status"} className={cn("flex gap-3 rounded-xl border p-3.5 text-sm leading-relaxed", map.cls, className)}>
      {map.icon}
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Shows whether a result came from live AI or from the offline local engine. */
export function ModeBadge({ mode }: { mode: Mode }) {
  return mode === "ai" ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
      <Sparkles className="h-3.5 w-3.5" /> Generated by AI (Gemini)
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
      <Cpu className="h-3.5 w-3.5" /> Offline local engine — not AI
    </span>
  );
}

/** Loading animation shown while generating. */
export function Generating({ label = "Generating…" }: { label?: string }) {
  return (
    <Card className="rise-in">
      <div className="flex items-center gap-3 text-navy">
        <Loader2 className="h-5 w-5 animate-spin text-brand" />
        <span className="font-semibold">{label}</span>
      </div>
      <div className="mt-5 space-y-3" aria-hidden>
        <div className="skeleton h-5 w-2/3 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-11/12 rounded" />
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton mt-6 h-5 w-1/2 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-5/6 rounded" />
      </div>
    </Card>
  );
}

export function Empty({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white/60 p-8 text-center">
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-brand">{icon}</div>
      <h3 className="text-lg font-bold text-navy">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-ink">{text}</p>
    </div>
  );
}
