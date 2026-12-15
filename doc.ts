// A tiny "document model" shared by the on-screen preview, printing,
// TXT download and Microsoft Word (.docx) download.
// Every tool converts its result into a Doc, so exports stay consistent.

export type Block =
  | { t: "title"; text: string; sub?: string }
  | { t: "meta"; items: [string, string][] }
  | { t: "h1" | "h2" | "h3"; text: string; right?: string }
  | { t: "p"; text: string; bold?: boolean; italic?: boolean }
  | { t: "ul"; items: string[] }
  | { t: "ol"; items: string[] }
  | { t: "q"; num: number; text: string; marks?: number; options?: string[] }
  | { t: "kv"; label: string; text: string }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "rule" }
  | { t: "pb" };

export interface Doc {
  title: string;
  filename: string; // without extension
  blocks: Block[];
}

const LETTERS = ["A", "B", "C", "D", "E", "F"];
export const letter = (i: number) => LETTERS[i] ?? String(i + 1);

/** Convert a Doc to clean plain text (used for Copy and TXT download). */
export function docToText(doc: Doc): string {
  const out: string[] = [];
  for (const b of doc.blocks) {
    switch (b.t) {
      case "title":
        out.push(b.text.toUpperCase());
        if (b.sub) out.push(b.sub);
        out.push("=".repeat(Math.min(60, Math.max(b.text.length, 20))), "");
        break;
      case "meta":
        for (const [k, v] of b.items) out.push(`${k}: ${v}`);
        out.push("");
        break;
      case "h1":
      case "h2":
      case "h3":
        out.push("", (b.t === "h3" ? b.text : b.text.toUpperCase()) + (b.right ? `   [${b.right}]` : ""));
        if (b.t !== "h3") out.push("-".repeat(Math.min(60, b.text.length + 6)));
        break;
      case "p":
        out.push(b.text, "");
        break;
      case "ul":
        for (const i of b.items) out.push(`  • ${i}`);
        out.push("");
        break;
      case "ol":
        b.items.forEach((i, n) => out.push(`  ${n + 1}. ${i}`));
        out.push("");
        break;
      case "q":
        out.push(`Q${b.num}. ${b.text}${b.marks ? `  [${b.marks} mark${b.marks > 1 ? "s" : ""}]` : ""}`);
        b.options?.forEach((o, n) => out.push(`     (${letter(n)}) ${o}`));
        out.push("");
        break;
      case "kv":
        out.push(`${b.label}: ${b.text}`);
        break;
      case "table": {
        out.push(b.head.join(" | "));
        for (const r of b.rows) out.push(r.join(" | "));
        out.push("");
        break;
      }
      case "rule":
        out.push("-".repeat(60), "");
        break;
      case "pb":
        out.push("", "~".repeat(60), "");
        break;
    }
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

/** Trigger a browser download for a Blob. */
export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function downloadTxt(doc: Doc) {
  saveBlob(new Blob([docToText(doc)], { type: "text/plain;charset=utf-8" }), `${doc.filename}.txt`);
}

/** Build and download a Microsoft Word (.docx) file. */
export async function downloadDocx(doc: Doc) {
  const d = await import("docx");
  const {
    Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
    WidthType, PageBreak, Tab, TabStopType, BorderStyle, ShadingType,
  } = d;

  const RIGHT_TAB = 9000; // twips, roughly the text width of an A4 page
  const children: (InstanceType<typeof Paragraph> | InstanceType<typeof Table>)[] = [];

  const para = (text: string, opts: { bold?: boolean; italics?: boolean; size?: number; after?: number } = {}) =>
    new Paragraph({
      spacing: { after: opts.after ?? 120 },
      children: [new TextRun({ text, bold: opts.bold, italics: opts.italics, size: opts.size })],
    });

  for (const b of doc.blocks) {
    switch (b.t) {
      case "title":
        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 60 },
            children: [new TextRun({ text: b.text, bold: true, size: 34, color: "101A38" })],
          }),
        );
        if (b.sub)
          children.push(
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
              children: [new TextRun({ text: b.sub, size: 24, color: "475569" })],
            }),
          );
        break;
      case "meta": {
        const cell = (text: string, bold: boolean) =>
          new TableCell({
            width: { size: 25, type: WidthType.PERCENTAGE },
            margins: { top: 60, bottom: 60, left: 100, right: 100 },
            children: [new Paragraph({ children: [new TextRun({ text, bold, size: 21 })] })],
          });
        const rows: InstanceType<typeof TableRow>[] = [];
        for (let i = 0; i < b.items.length; i += 2) {
          const a = b.items[i];
          const c = b.items[i + 1];
          rows.push(
            new TableRow({
              children: [cell(a[0], true), cell(a[1], false), cell(c ? c[0] : "", true), cell(c ? c[1] : "", false)],
            }),
          );
        }
        children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows }));
        children.push(para("", { after: 120 }));
        break;
      }
      case "h1":
      case "h2":
      case "h3": {
        const level = b.t === "h1" ? HeadingLevel.HEADING_1 : b.t === "h2" ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3;
        const size = b.t === "h1" ? 30 : b.t === "h2" ? 26 : 23;
        const runs: InstanceType<typeof TextRun>[] = [new TextRun({ text: b.text, bold: true, size, color: "101A38" })];
        if (b.right) runs.push(new TextRun({ children: [new Tab(), b.right], bold: true, size: 22 }));
        children.push(
          new Paragraph({
            heading: level,
            spacing: { before: 240, after: 120 },
            tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
            children: runs,
            border: b.t === "h3" ? undefined : { bottom: { style: BorderStyle.SINGLE, size: 6, color: "3730A3", space: 2 } },
          }),
        );
        break;
      }
      case "p":
        children.push(para(b.text, { bold: b.bold, italics: b.italic }));
        break;
      case "ul":
        for (const item of b.items)
          children.push(
            new Paragraph({ bullet: { level: 0 }, spacing: { after: 60 }, children: [new TextRun({ text: item })] }),
          );
        children.push(para("", { after: 60 }));
        break;
      case "ol":
        b.items.forEach((item, n) =>
          children.push(
            new Paragraph({
              indent: { left: 360, hanging: 360 },
              spacing: { after: 60 },
              children: [new TextRun({ text: `${n + 1}.  ${item}` })],
            }),
          ),
        );
        children.push(para("", { after: 60 }));
        break;
      case "q": {
        const runs: InstanceType<typeof TextRun>[] = [new TextRun({ text: `Q${b.num}.  `, bold: true }), new TextRun({ text: b.text })];
        if (b.marks) runs.push(new TextRun({ children: [new Tab(), `[${b.marks}]`], bold: true }));
        children.push(
          new Paragraph({
            spacing: { before: 120, after: 60 },
            keepNext: !!b.options,
            tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
            children: runs,
          }),
        );
        b.options?.forEach((o, n) =>
          children.push(
            new Paragraph({
              indent: { left: 720 },
              spacing: { after: 30 },
              children: [new TextRun({ text: `(${letter(n)})  ${o}` })],
            }),
          ),
        );
        break;
      }
      case "kv":
        children.push(
          new Paragraph({
            spacing: { after: 80 },
            children: [new TextRun({ text: `${b.label}: `, bold: true }), new TextRun({ text: b.text })],
          }),
        );
        break;
      case "table": {
        const mk = (text: string, head: boolean) =>
          new TableCell({
            margins: { top: 60, bottom: 60, left: 100, right: 100 },
            shading: head ? { type: ShadingType.CLEAR, fill: "E0E7FF", color: "auto" } : undefined,
            children: [new Paragraph({ children: [new TextRun({ text, bold: head, size: 21 })] })],
          });
        children.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({ tableHeader: true, children: b.head.map((h) => mk(h, true)) }),
              ...b.rows.map((r) => new TableRow({ children: r.map((c) => mk(c, false)) })),
            ],
          }),
        );
        children.push(para("", { after: 120 }));
        break;
      }
      case "rule":
        children.push(
          new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "94A3B8", space: 1 } }, children: [] }),
        );
        break;
      case "pb":
        children.push(new Paragraph({ children: [new PageBreak()] }));
        break;
    }
  }

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 360 },
      children: [new TextRun({ text: "Generated with QuizNova AI — Learn Smarter. Prepare Better.", size: 16, color: "94A3B8" })],
    }),
  );

  const file = new Document({
    creator: "QuizNova AI",
    title: doc.title,
    styles: { default: { document: { run: { font: "Calibri", size: 22 } } } },
    sections: [{ properties: { page: { margin: { top: 1000, bottom: 1000, left: 1100, right: 1100 } } }, children }],
  });
  const blob = await Packer.toBlob(file);
  saveBlob(blob, `${doc.filename}.docx`);
}

/** Print the page. We rename the tab so "Save as PDF" suggests a good file name. */
export function printDoc(filename?: string) {
  const old = document.title;
  if (filename) document.title = filename;
  const restore = () => {
    document.title = old;
    window.removeEventListener("afterprint", restore);
  };
  window.addEventListener("afterprint", restore);
  window.print();
}

export const safeName = (s: string) =>
  (s || "quiznova").trim().replace(/[^a-z0-9]+/gi, "_").replace(/^_+|_+$/g, "").slice(0, 60) || "quiznova";
