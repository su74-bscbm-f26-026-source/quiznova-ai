import { useId } from "react";

/** Custom QN monogram. Navy → indigo → cyan gradient. Not based on any existing brand. */
export function LogoMark({ size = 40 }: { size?: number }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="QuizNova AI logo" className="shrink-0">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#101A38" />
          <stop offset="0.55" stopColor="#3730A3" />
          <stop offset="1" stopColor="#0891B2" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${id})`} />
      <circle cx="23" cy="30" r="11" fill="none" stroke="#fff" strokeWidth="5.5" />
      <path d="M28.5 35.5 L35.5 43.5" stroke="#67E8F9" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M41 42 V20 L54 42 V20" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="53" cy="12" r="2.6" fill="#34D399" />
    </svg>
  );
}

export function Logo({ light = false, size = 40 }: { light?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-3">
      <LogoMark size={size} />
      <span className="leading-tight">
        <span className={`block text-lg font-extrabold tracking-tight ${light ? "text-white" : "text-navy"}`}>
          QuizNova <span className="text-aqua">AI</span>
        </span>
        <span className={`block text-[11px] font-medium ${light ? "text-slate-300" : "text-ink"}`}>Learn Smarter. Prepare Better.</span>
      </span>
    </span>
  );
}
