import { useRef, useState } from "react";
import { BookOpen, FileUp, Trash2 } from "lucide-react";
import { SAMPLES, sampleText, type Sample } from "../data/samples";
import { detectKind, MAX_FILE_MB, pdfPageCount, readDocx, readPdfPages, readTxt } from "../lib/files";
import { countWords } from "../lib/storage";
import { Alert, Button, Field, Select, TextArea, TextInput } from "./ui";

interface Props {
  value: string;
  onChange: (v: string) => void;
  label?: string;
  placeholder?: string;
  rows?: number;
  /** Called when a sample topic is loaded so the parent can fill subject/topic fields. */
  onSample?: (sample: Sample, topic: string | null) => void;
}

/** Study-material input: paste text, upload PDF / DOCX / TXT (with PDF page range), or load a sample. */
export function SourceInput({ value, onChange, label = "Study material", placeholder, rows = 9, onSample }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "error" | "success" | "info"; text: string } | null>(null);
  const [pdf, setPdf] = useState<{ file: File; pages: number; from: number; to: number } | null>(null);

  const words = countWords(value);

  const extractPdf = async (file: File, from: number, to: number) => {
    setBusy(true);
    setMsg(null);
    try {
      const text = await readPdfPages(file, from, to);
      if (text.replace(/\s/g, "").length < 20) {
        setMsg({
          kind: "error",
          text: "No selectable text was found in these pages. This PDF is probably scanned (images of pages). Scanned PDFs need OCR, which is planned for a future version. Please upload a text-based PDF, DOCX or TXT, or paste the text.",
        });
        return;
      }
      onChange(text);
      setMsg({ kind: "success", text: `Extracted text from pages ${from}–${Math.min(to, pdf?.pages ?? to)} (${countWords(text).toLocaleString()} words). You can edit it below.` });
    } catch {
      setMsg({ kind: "error", text: "This PDF could not be read. It may be damaged or password-protected." });
    } finally {
      setBusy(false);
    }
  };

  const onFile = async (file?: File) => {
    if (!file) return;
    setMsg(null);
    setPdf(null);
    const kind = detectKind(file);
    if (!kind) {
      setMsg({ kind: "error", text: "Unsupported file type. Please upload a PDF, DOCX or TXT file." });
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setMsg({ kind: "error", text: `The file is larger than ${MAX_FILE_MB} MB. Please upload a smaller file or select fewer pages.` });
      return;
    }
    setBusy(true);
    try {
      if (kind === "txt") {
        const t = (await readTxt(file)).trim();
        if (!t) throw new Error("empty");
        onChange(t);
        setMsg({ kind: "success", text: `Loaded ${file.name} (${countWords(t).toLocaleString()} words).` });
      } else if (kind === "docx") {
        const t = await readDocx(file);
        if (!t) throw new Error("empty");
        onChange(t);
        setMsg({ kind: "success", text: `Extracted text from ${file.name} (${countWords(t).toLocaleString()} words). Images and complex formatting are not included.` });
      } else {
        const pages = await pdfPageCount(file);
        setPdf({ file, pages, from: 1, to: pages });
        setBusy(false);
        await extractPdf(file, 1, pages);
      }
    } catch {
      setMsg({ kind: "error", text: "Could not read this file. It may be empty, damaged or password-protected." });
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const loadSample = (v: string) => {
    if (!v) return;
    const [id, topic] = v.split("::");
    const s = SAMPLES.find((x) => x.id === id);
    if (!s) return;
    onChange(sampleText(s, topic ? [topic] : undefined));
    onSample?.(s, topic || null);
    setPdf(null);
    setMsg({ kind: "info", text: `Loaded sample: ${s.subject}${topic ? ` — ${topic}` : " (all topics)"}.` });
  };

  return (
    <div className="space-y-3">
      <Field label={label} hint="Paste a paragraph, chapter, lecture notes or document text — or upload a file below.">
        <TextArea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          placeholder={placeholder ?? "Paste your study material here…"}
          aria-label={label}
        />
      </Field>

      <div className="flex flex-wrap items-center gap-2">
        <input ref={fileRef} type="file" accept=".pdf,.docx,.txt,application/pdf,text/plain" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} aria-label="Upload study file" />
        <Button variant="secondary" size="sm" loading={busy} onClick={() => fileRef.current?.click()} icon={<FileUp className="h-4 w-4" />}>
          Upload PDF / DOCX / TXT
        </Button>
        <div className="flex items-center gap-1.5">
          <BookOpen className="h-4 w-4 text-aqua" aria-hidden />
          <Select aria-label="Load a sample" className="!w-auto !py-1.5 text-xs" value="" onChange={(e) => loadSample(e.target.value)}>
            <option value="">Load a sample…</option>
            {SAMPLES.map((s) => (
              <optgroup key={s.id} label={`${s.emoji} ${s.subject}`}>
                <option value={`${s.id}::`}>{s.subject} — all topics</option>
                {s.topics.map((t) => (
                  <option key={t.name} value={`${s.id}::${t.name}`}>
                    {t.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
        </div>
        {value && (
          <Button variant="ghost" size="sm" onClick={() => { onChange(""); setPdf(null); setMsg(null); }} icon={<Trash2 className="h-4 w-4" />}>
            Clear
          </Button>
        )}
        <span className="ml-auto font-mono text-xs text-slate-500">{words.toLocaleString()} words</span>
      </div>

      {pdf && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3">
          <p className="mb-2 text-sm font-semibold text-navy">
            PDF page range <span className="font-mono text-xs font-normal text-slate-500">({pdf.pages} pages in total)</span>
          </p>
          <div className="flex flex-wrap items-end gap-3">
            <Field label="From page">
              <TextInput type="number" min={1} max={pdf.pages} value={pdf.from} className="!w-24" onChange={(e) => setPdf({ ...pdf, from: Number(e.target.value) })} />
            </Field>
            <Field label="To page">
              <TextInput type="number" min={1} max={pdf.pages} value={pdf.to} className="!w-24" onChange={(e) => setPdf({ ...pdf, to: Number(e.target.value) })} />
            </Field>
            <Button
              size="sm"
              loading={busy}
              onClick={() => {
                const from = Math.min(Math.max(1, pdf.from || 1), pdf.pages);
                const to = Math.min(Math.max(from, pdf.to || from), pdf.pages);
                setPdf({ ...pdf, from, to });
                extractPdf(pdf.file, from, to);
              }}
            >
              Extract these pages
            </Button>
          </div>
        </div>
      )}

      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
    </div>
  );
}
