// Reading uploaded study files in the browser. Nothing is uploaded to a server here:
// text is extracted locally and only sent to the AI when you press Generate.

export const MAX_FILE_MB = 25;

export type FileKind = "pdf" | "docx" | "txt";

export function detectKind(file: File): FileKind | null {
  const n = file.name.toLowerCase();
  if (n.endsWith(".pdf") || file.type === "application/pdf") return "pdf";
  if (n.endsWith(".docx")) return "docx";
  if (n.endsWith(".txt") || file.type === "text/plain") return "txt";
  return null;
}

export const readTxt = (file: File) => file.text();

export async function readDocx(file: File): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
  return result.value.replace(/\n{3,}/g, "\n\n").trim();
}

/* ------------------------------- PDF (pdf.js) ------------------------------- */

type PdfDoc = import("pdfjs-dist").PDFDocumentProxy;

async function loadPdf(file: File): Promise<PdfDoc> {
  const pdfjs = await import("pdfjs-dist");
  if (!pdfjs.GlobalWorkerOptions.workerPort) {
    // The worker is bundled inline, so it works on any hosting without extra files.
    const { default: PdfWorker } = await import("pdfjs-dist/build/pdf.worker.min.mjs?worker&inline");
    pdfjs.GlobalWorkerOptions.workerPort = new PdfWorker();
  }
  const data = new Uint8Array(await file.arrayBuffer());
  return pdfjs.getDocument({ data }).promise;
}

export async function pdfPageCount(file: File): Promise<number> {
  const pdf = await loadPdf(file);
  const n = pdf.numPages;
  await pdf.destroy();
  return n;
}

/** Extract selectable text from pages [from..to] (1-based, inclusive). */
export async function readPdfPages(file: File, from: number, to: number): Promise<string> {
  const pdf = await loadPdf(file);
  try {
    const last = Math.min(to, pdf.numPages);
    const parts: string[] = [];
    for (let p = Math.max(1, from); p <= last; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      let line = "";
      const lines: string[] = [];
      for (const item of content.items) {
        if (!("str" in item)) continue;
        line += item.str + (item.hasEOL ? "" : " ");
        if (item.hasEOL) {
          lines.push(line.trim());
          line = "";
        }
      }
      if (line.trim()) lines.push(line.trim());
      parts.push(lines.join("\n"));
    }
    return parts.join("\n\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  } finally {
    await pdf.destroy();
  }
}
