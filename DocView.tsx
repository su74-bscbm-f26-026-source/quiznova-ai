import { Fragment, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Download, FileText, Printer, RefreshCw, FileDown } from "lucide-react";
import type { Doc } from "../lib/doc";
import { docToText, downloadDocx, downloadTxt, letter, printDoc } from "../lib/doc";
import { Alert, Button } from "./ui";

/** Renders a Doc like a clean sheet of paper. */
function DocBody({ doc, plain = false }: { doc: Doc; plain?: boolean }) {
  return (
    <article
      className={`text-[15px] leading-relaxed text-slate-800 ${plain ? "" : "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10"}`}
    >
      {doc.blocks.map((b, i) => {
        switch (b.t) {
          case "title":
            return (
              <header key={i} className="mb-5 border-b-2 border-navy pb-4 text-center">
                <h2 className="text-2xl font-extrabold tracking-tight text-navy">{b.text}</h2>
                {b.sub && <p className="mt-1 font-semibold text-slate-600">{b.sub}</p>}
              </header>
            );
          case "meta":
            return (
              <div key={i} className="avoid-break mb-5 grid grid-cols-1 overflow-hidden rounded-lg border border-slate-300 text-sm sm:grid-cols-2">
                {b.items.map(([k, v]) => (
                  <div key={k} className="flex gap-2 border-b border-slate-200 px-3 py-2 sm:odd:border-r">
                    <span className="font-bold text-navy">{k}:</span>
                    <span>{v}</span>
                  </div>
                ))}
              </div>
            );
          case "h1":
          case "h2":
            return (
              <h3 key={i} className="mb-3 mt-7 flex items-baseline justify-between gap-3 border-b border-brand/40 pb-1 text-lg font-bold text-navy">
                <span>{b.text}</span>
                {b.right && <span className="shrink-0 text-sm">{b.right}</span>}
              </h3>
            );
          case "h3":
            return (
              <h4 key={i} className="mb-2 mt-5 font-bold text-navy">
                {b.text}
              </h4>
            );
          case "p":
            return (
              <p key={i} className={`mb-3 ${b.bold ? "font-bold text-navy" : ""} ${b.italic ? "italic text-slate-600" : ""}`}>
                {b.text}
              </p>
            );
          case "ul":
            return (
              <ul key={i} className="mb-3 list-disc space-y-1 pl-6">
                {b.items.map((it, n) => (
                  <li key={n}>{it}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="mb-3 list-decimal space-y-1 pl-6">
                {b.items.map((it, n) => (
                  <li key={n}>{it}</li>
                ))}
              </ol>
            );
          case "q":
            return (
              <div key={i} className="avoid-break mb-4">
                <div className="flex justify-between gap-4">
                  <p>
                    <span className="mr-2 font-bold text-navy">Q{b.num}.</span>
                    {b.text}
                  </p>
                  {b.marks !== undefined && <span className="shrink-0 font-bold text-navy">[{b.marks}]</span>}
                </div>
                {b.options && (
                  <ol className="mt-1.5 grid gap-x-6 gap-y-1 pl-6 sm:grid-cols-2">
                    {b.options.map((o, n) => (
                      <li key={n} className="flex gap-2">
                        <span className="font-semibold">({letter(n)})</span>
                        <span>{o}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            );
          case "kv":
            return (
              <p key={i} className="mb-2">
                <span className="font-bold text-navy">{b.label}: </span>
                {b.text}
              </p>
            );
          case "table":
            return (
              <div key={i} className="avoid-break mb-4 overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr>
                      {b.head.map((h) => (
                        <th key={h} className="border border-slate-300 bg-indigo-50 px-3 py-2 text-left font-bold text-navy">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, n) => (
                      <tr key={n} className={n === b.rows.length - 1 ? "font-bold" : ""}>
                        {r.map((c, k) => (
                          <td key={k} className="border border-slate-300 px-3 py-2">
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "rule":
            return <hr key={i} className="my-4 border-slate-300" />;
          case "pb":
            return (
              <Fragment key={i}>
                <div className="page-break" />
                <hr className="my-8 border-dashed border-slate-300 print:hidden" />
              </Fragment>
            );
        }
      })}
      <footer className="mt-8 border-t border-slate-200 pt-3 text-center text-xs text-slate-400">
        Generated with QuizNova AI — Learn Smarter. Prepare Better.
      </footer>
    </article>
  );
}

/**
 * Invisible on screen. When the user prints, the app (#root) is hidden and only this
 * copy of the document is printed — so there are no blank pages or stray buttons.
 */
export function PrintOnly({ doc }: { doc: Doc }) {
  return createPortal(
    <div className="print-root hidden print:block">
      <DocBody doc={doc} plain />
    </div>,
    document.body,
  );
}

/** On-screen document preview that is also what gets printed. */
export function DocView({ doc }: { doc: Doc }) {
  return (
    <>
      <DocBody doc={doc} />
      <PrintOnly doc={doc} />
    </>
  );
}

interface ActionsProps {
  doc: Doc;
  onRegenerate?: () => void;
  regenerating?: boolean;
  extra?: React.ReactNode;
}

/** Copy / TXT / Word / Print / Save as PDF / Regenerate buttons. */
export function ResultActions({ doc, onRegenerate, regenerating, extra }: ActionsProps) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "success" | "error" | "info"; text: string } | null>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(docToText(doc));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setMsg({ kind: "error", text: "Copy was blocked by the browser. Use the TXT download instead." });
    }
  };

  const word = async () => {
    setBusy(true);
    try {
      await downloadDocx(doc);
      setMsg({ kind: "success", text: `Downloaded ${doc.filename}.docx — open it in Microsoft Word.` });
    } catch {
      setMsg({ kind: "error", text: "Could not create the Word file. Please try the TXT download." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="no-print space-y-3 print:hidden">
      <div className="flex flex-wrap gap-2">
        {onRegenerate && (
          <Button variant="accent" size="sm" onClick={onRegenerate} loading={regenerating} icon={<RefreshCw className="h-4 w-4" />}>
            Regenerate
          </Button>
        )}
        <Button variant="secondary" size="sm" onClick={copy} icon={copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}>
          {copied ? "Copied!" : "Copy"}
        </Button>
        <Button variant="secondary" size="sm" onClick={() => downloadTxt(doc)} icon={<FileText className="h-4 w-4" />}>
          TXT
        </Button>
        <Button variant="primary" size="sm" onClick={word} loading={busy} icon={<Download className="h-4 w-4" />}>
          Word (.docx)
        </Button>
        <Button variant="secondary" size="sm" onClick={() => printDoc(doc.filename)} icon={<Printer className="h-4 w-4" />}>
          Print
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setMsg({ kind: "info", text: "In the print window, choose “Save as PDF” as the destination." });
            setTimeout(() => printDoc(doc.filename), 150);
          }}
          icon={<FileDown className="h-4 w-4" />}
        >
          Save as PDF
        </Button>
        {extra}
      </div>
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
    </div>
  );
}
