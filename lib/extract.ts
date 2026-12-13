import type { GameQuestion } from "./types";

type Segment = { time: string | null; text: string };
type Sentence = { time: string | null; text: string; index: number };

export type DerivedNotes = {
  summary: string;
  keyPoints: string[];
  definitions: { term: string; definition: string }[];
  formulas: string[];
  flashcards: { front: string; back: string }[];
  questions: GameQuestion[];
  outline: { time: string; text: string }[];
  markdown: string;
  wordCount: number;
  source: "extractive";
};

const STOP = new Set(
  "a an the and or but if then than that this these those of in on at to for from with without by as is are was were be been being it its it's we you your our their they he she i me my mine not no do does did done have has had can could should would will may might must about into over under again more most some such only own same so too very just also there here what which who whom whose when where why how all any both each few other".split(" "),
);

function clean(text: string): string {
  return text.replace(/\s+/g, " ").replace(/^[,;:\-\s]+/, "").trim();
}

function parseSegments(raw: string): Segment[] {
  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const segments: Segment[] = [];
  const stamp = /^[\[(]?(\d{1,2}(?::\d{2}){1,2})[\])]?\s*[-–—:]?\s*(.*)$/;
  for (const line of lines) {
    const m = line.match(stamp);
    if (m && m[2]) {
      const parts = m[1].split(":").map(Number);
      const seconds = parts.reduce((acc, part) => acc * 60 + part, 0);
      const hh = Math.floor(seconds / 3600);
      const mm = Math.floor((seconds % 3600) / 60);
      const ss = seconds % 60;
      const time = hh > 0 ? `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}` : `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
      segments.push({ time, text: clean(m[2]) });
    } else {
      segments.push({ time: null, text: clean(line) });
    }
  }
  if (segments.length === 1 && segments[0].text.length > 500) {
    const sentences = segments[0].text.split(/(?<=[.!?])\s+/);
    return sentences.map((s) => ({ time: null, text: clean(s) }));
  }
  return segments;
}

export function deriveNotes(rawTranscript: string): DerivedNotes {
  const transcript = rawTranscript.trim();
  if (transcript.length < 40) {
    throw new Error("The transcript is too short to derive notes. Add at least a few sentences.");
  }
  const segments = parseSegments(transcript);
  const sentences: Sentence[] = [];
  let idx = 0;
  for (const seg of segments) {
    const parts = seg.text.split(/(?<=[.!?])\s+/).map(clean).filter((p) => p.length > 2);
    for (const p of parts) {
      sentences.push({ time: seg.time, text: p, index: idx++ });
    }
  }

  const freq = new Map<string, number>();
  for (const s of sentences) {
    for (const w of s.text.toLowerCase().match(/[a-z][a-z'-]{2,}/g) || []) {
      if (STOP.has(w)) continue;
      freq.set(w, (freq.get(w) || 0) + 1);
    }
  }

  const cues = ["important", "definition", "formula", "equation", "because", "therefore", "means", "remember", "key", "first", "finally", "exam", "example"];
  const scored = sentences
    .filter((s) => s.text.split(" ").length >= 5)
    .map((s) => {
      const words = s.text.toLowerCase().match(/[a-z][a-z'-]{2,}/g) || [];
      const content = words.filter((w) => !STOP.has(w));
      const density = content.reduce((acc, w) => acc + Math.min(4, freq.get(w) || 0), 0) / Math.max(6, content.length);
      const cue = cues.some((c) => s.text.toLowerCase().includes(c)) ? 0.8 : 0;
      const length = Math.min(1, content.length / 12);
      return { ...s, score: density + cue + length };
    })
    .sort((a, b) => b.score - a.score);

  const key = scored.slice(0, Math.min(10, Math.max(3, Math.ceil(sentences.length * 0.3)))).sort((a, b) => a.index - b.index);
  const keyPoints = key.map((s) => (s.time ? `[${s.time}] ${s.text}` : s.text));
  const summary = key.slice(0, 3).map((s) => s.text).join(" ");

  const definitions: { term: string; definition: string }[] = [];
  for (const s of sentences) {
    const m = s.text.match(/^([A-Z][\w\s()\-']{1,48}?)\s+(?:is|are|means|refers to|is defined as|are defined as)\s+(.{8,220})$/);
    if (m) {
      const term = clean(m[1]);
      if (term.split(" ").length > 6) continue;
      const definition = clean(m[2]);
      if (!definitions.some((d) => d.term.toLowerCase() === term.toLowerCase())) definitions.push({ term, definition });
    }
    if (definitions.length >= 10) break;
  }

  const formulas = Array.from(
    new Set(
      sentences
        .map((s) => s.text)
        .filter((t) => t.includes("=") && t.length < 160 && /[a-zA-Z]/.test(t))
        .map((t) => clean(t.replace(/^.*?formula[^=]*?:/i, ""))),
    ),
  ).slice(0, 12);

  const flashcards: { front: string; back: string }[] = definitions.map((d) => ({ front: `What is ${d.term}?`, back: d.definition }));
  for (const s of key.slice(0, 12)) {
    if (flashcards.length >= 12) break;
    const words = s.text.split(" ").filter((w) => w.replace(/[^A-Za-z]/g, "").length > 5);
    if (!words.length) continue;
    const target = words[0].replace(/[^A-Za-z-]/g, "");
    if (!target) continue;
    flashcards.push({ front: s.text.replace(target, "_____"), back: target });
  }

  const questions = buildQuestions(definitions, key, formulas);
  const outline = segments
    .filter((s) => s.time)
    .slice(0, 40)
    .map((s) => ({ time: s.time as string, text: s.text.slice(0, 220) }));

  const md: string[] = [];
  md.push(`## Summary\n${summary || keyPoints[0] || "No summary could be derived."}`);
  md.push(`## Key points\n${keyPoints.map((k) => `- ${k}`).join("\n") || "- Not enough transcript content."}`);
  if (outline.length) {
    md.push(`## Timestamped outline\n${outline.map((o) => `- **${o.time}** — ${o.text}`).join("\n")}`);
  }
  if (definitions.length) {
    md.push(`## Definitions\n${definitions.map((d) => `- **${d.term}:** ${d.definition}`).join("\n")}`);
  }
  if (formulas.length) {
    md.push(`## Formulas & equations found\n${formulas.map((f) => `- \`${f}\``).join("\n")}`);
  }
  if (flashcards.length) {
    md.push(`## Flashcards\n${flashcards.map((f) => `- **Q:** ${f.front}\n  **A:** ${f.back}`).join("\n")}`);
  }
  if (questions.length) {
    md.push(`## Practice questions\n${questions.map((q, i) => `${i + 1}. ${q.prompt}\n   ${q.options.map((o, j) => `${String.fromCharCode(65 + j)}. ${o}`).join("  ")}\n   _Answer: ${String.fromCharCode(65 + q.answer)} — ${q.explanation}_`).join("\n")}`);
  }
  md.push(`## Revision checklist\n${keyPoints.slice(0, 5).map((k, i) => `- [ ] Re-explain point ${i + 1} in your own words`).join("\n")}`);

  return {
    summary,
    keyPoints,
    definitions,
    formulas,
    flashcards,
    questions,
    outline,
    markdown: md.join("\n\n"),
    wordCount: sentences.reduce((acc, s) => acc + s.text.split(" ").length, 0),
    source: "extractive",
  };
}

function buildQuestions(
  definitions: { term: string; definition: string }[],
  key: { text: string; time: string | null }[],
  formulas: string[],
): GameQuestion[] {
  const out: GameQuestion[] = [];
  const terms = definitions.map((d) => d.term);
  for (const d of definitions.slice(0, 6)) {
    const distractors = definitions.filter((x) => x.term !== d.term).map((x) => x.term);
    const fallback = ["Theory of relativity", "Mitochondrial membrane", "Quadratic formula", "Photosynthesis"];
    while (distractors.length < 3) distractors.push(fallback[distractors.length] || "None of these");
    const options = [d.term, ...distractors.slice(0, 3)].sort((a, b) => a.localeCompare(b));
    out.push({
      id: `derived-def-${out.length}`,
      prompt: `Which term best matches this description? "${d.definition.slice(0, 180)}"`,
      options,
      answer: options.indexOf(d.term),
      explanation: `${d.term}: ${d.definition}`,
      subject: "From your material",
    });
  }
  for (const f of formulas.slice(0, 4)) {
    const m = f.match(/^([^=]{1,30})=(.*)$/);
    if (!m) continue;
    const left = m[1].trim();
    const right = m[2].trim();
    if (!left || !right) continue;
    const wrong = formulas.filter((x) => x !== f).slice(0, 3).map((x) => x.split("=")[1]?.trim() || "none");
    while (wrong.length < 3) wrong.push(["0", "1", "none of these"][wrong.length]);
    const options = [right, ...wrong.slice(0, 3)].sort((a, b) => a.localeCompare(b));
    out.push({
      id: `derived-formula-${out.length}`,
      prompt: `In the formula "${left} = ?", what belongs on the right?`,
      options,
      answer: options.indexOf(right),
      explanation: `From your transcript: ${f}`,
      subject: "From your material",
    });
  }
  if (out.length < 3) {
    for (const s of key.slice(0, 4)) {
      const words = s.text.split(" ").filter((w) => w.replace(/[^A-Za-z]/g, "").length > 6);
      if (!words.length) continue;
      const target = words[0].replace(/[^A-Za-z-]/g, "");
      const others = key
        .flatMap((k) => k.text.split(" "))
        .map((w) => w.replace(/[^A-Za-z-]/g, ""))
        .filter((w) => w.length > 6 && w.toLowerCase() !== target.toLowerCase())
        .slice(0, 3);
      while (others.length < 3) others.push(["concept", "process", "structure"][others.length]);
      const options = [target, ...others].sort((a, b) => a.localeCompare(b));
      out.push({
        id: `derived-cloze-${out.length}`,
        prompt: s.text.replace(target, "_____").slice(0, 220),
        options,
        answer: options.indexOf(target),
        explanation: `Original line: ${s.text.slice(0, 220)}`,
        subject: "From your material",
      });
    }
  }
  return out.slice(0, 8);
}
