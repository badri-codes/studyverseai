const MAP: Record<string, string> = {
  "√": "sqrt ", "²": "^2", "³": "^3", "±": "+/-", "×": "x", "÷": "/", "−": "-",
  "π": "pi", "θ": "theta", "→": "->", "≥": ">=", "≤": "<=", "≈": "~", "∞": "infinity",
  "·": "*", "—": "-", "–": "-", "’": "'", "‘": "'", "“": '"', "”": '"', "•": "-",
  "₀": "0", "₁": "1", "₂": "2", "₃": "3", "ₙ": "n", "⁺": "+", "⁻": "-", "Δ": "delta",
  "α": "alpha", "β": "beta", "λ": "lambda", "μ": "mu", "∑": "sum", "∫": "integral",
};

function sanitize(input: string): string {
  let out = "";
  for (const ch of input) {
    const code = ch.codePointAt(0) ?? 63;
    if (code === 10 || code === 9) out += " ";
    else if (code < 32) out += " ";
    else if (code < 127) out += ch;
    else if (code <= 255) out += ch;
    else out += MAP[ch] ?? "?";
  }
  return out
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function stripMarkdown(md: string): string[] {
  const cleaned = md
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/```[a-z]*\n?/gi, ""))
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^>\s?/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "• ")
    .replace(/^\s*(\d+)\.\s+/gm, "$1. ");
  return cleaned.split(/\r?\n/);
}

function wrap(line: string, width: number): string[] {
  if (line.trim() === "") return [""];
  const words = line.split(/\s+/);
  const out: string[] = [];
  let current = "";
  for (const word of words) {
    if (word.length > width) {
      if (current) { out.push(current); current = ""; }
      for (let i = 0; i < word.length; i += width) out.push(word.slice(i, i + width));
      continue;
    }
    if ((current + " " + word).trim().length > width) {
      out.push(current.trim());
      current = word;
    } else {
      current = (current + " " + word).trim();
    }
  }
  if (current.trim()) out.push(current.trim());
  return out.length ? out : [""];
}

/** Minimal dependency-free PDF generator for exported study notes (A4, Helvetica). */
export function markdownToPdf(title: string, markdown: string): Buffer {
  const pageWidth = 595;
  const pageHeight = 842;
  const margin = 50;
  const bodyWidth = 92;
  const lineHeight = 15;
  const top = 760;
  const bottom = 60;

  const bodyLines = stripMarkdown(markdown).flatMap((line) => wrap(line, bodyWidth));
  const pages: string[][] = [];
  let page: string[] = [];
  let y = 0;
  const push = (text: string) => {
    if (y === 0 || y < bottom) {
      if (page.length) pages.push(page);
      page = [];
      y = top;
    }
    page.push(`BT /F1 11 Tf ${margin} ${y} Td (${sanitize(text)}) Tj ET`);
    y -= lineHeight;
  };
  for (const line of bodyLines) push(line);
  if (page.length) pages.push(page);

  const titleLines = wrap(title, 52).slice(0, 3);
  const firstPageHeader = titleLines
    .map((l, i) => `BT /F2 20 Tf ${margin} ${800 - i * 26} Td (${sanitize(l)}) Tj ET`)
    .join("\n") +
    `\nBT /F1 9 Tf ${margin} ${800 - titleLines.length * 26 - 4} Td (STUDYVERSE AI - exported study notes) Tj ET`;

  const total = pages.length;
  const pageContents = pages.map((lines, index) => {
    const header = index === 0 ? firstPageHeader : "";
    const footer = `BT /F1 8 Tf ${margin} 30 Td (STUDYVERSE AI - page ${index + 1} of ${total}) Tj ET`;
    return [header, ...lines, footer].filter(Boolean).join("\n");
  });

  const objects: string[] = [];
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
  objects[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";

  const kids: string[] = [];
  pageContents.forEach((content, i) => {
    const contentNum = 5 + i * 2;
    const pageNum = 6 + i * 2;
    const length = Buffer.byteLength(content, "latin1");
    objects[contentNum] = `<< /Length ${length} >>\nstream\n${content}\nendstream`;
    objects[pageNum] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentNum} 0 R >>`;
    kids.push(`${pageNum} 0 R`);
  });
  objects[2] = `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${pageContents.length} >>`;

  const totalObjects = 4 + pageContents.length * 2;
  let body = "";
  const offsets: number[] = new Array(totalObjects + 1).fill(0);
  const header = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
  for (let i = 1; i <= totalObjects; i++) {
    offsets[i] = Buffer.byteLength(header + body, "latin1");
    body += `${i} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefStart = Buffer.byteLength(header + body, "latin1");
  let xref = `xref\n0 ${totalObjects + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= totalObjects; i++) xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  const trailer = `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return Buffer.from(header + body + xref + trailer, "latin1");
}

export function safeFilename(title: string): string {
  return title
    .replace(/[^a-zA-Z0-9\-_ ]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60) || "studyverse-notes";
}
