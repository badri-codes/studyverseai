"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import {
  AlertCircle, BookOpen, Camera, Check, Download, FileText, Image as ImageIcon, Loader2, NotebookPen, Pencil,
  Plus, Search, Sparkles, Trash2, Upload, Wand2, X,
} from "lucide-react";
import { createNoteAction, deleteNoteAction, deriveNoteAssetsAction, ocrImageAction, updateNoteAction } from "@/app/actions/notes";
import { aiSummarizeNoteAction } from "@/app/actions/ai";
import type { Note } from "@/lib/types";
import { cn, EmptyState, Markdown } from "@/components/ui/Primitives";
import { Modal } from "@/components/ui/Modal";
import { fmtDate } from "@/lib/format";

type Draft = { id?: string; title: string; subject: string; chapter: string; content: string };

export function NotesManager({ notes, subjects, aiConfigured }: { notes: Note[]; subjects: string[]; aiConfigured: boolean }) {
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("All");
  const [selected, setSelected] = useState<Note | null>(notes[0] ?? null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>({ title: "", subject: subjects[0] || "General", chapter: "", content: "" });
  const [assets, setAssets] = useState<{ kind: "auto" | "ai"; markdown: string; summary?: string; flashcards?: { front: string; back: string }[]; questions?: { prompt: string; options: string[]; answer: number; explanation: string }[] } | null>(null);
  const [ocrOpen, setOcrOpen] = useState(false);
  const [ocrText, setOcrText] = useState("");
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [noteMsg, setNoteMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const subjectOptions = ["All", ...Array.from(new Set([...subjects, ...notes.map((n) => n.subject)]))];
  const filtered = notes.filter((n) =>
    (subject === "All" || n.subject === subject) &&
    (!query || `${n.title} ${n.subject} ${n.chapter} ${n.content}`.toLowerCase().includes(query.toLowerCase())),
  );

  function openNew() {
    setDraft({ title: "", subject: subjects[0] || "General", chapter: "", content: "" });
    setEditorOpen(true);
  }

  function openEdit(n: Note) {
    setDraft({ id: n.id, title: n.title, subject: n.subject, chapter: n.chapter, content: n.content });
    setEditorOpen(true);
  }

  async function saveNote(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = draft.id
        ? await updateNoteAction({ id: draft.id, title: draft.title, subject: draft.subject, chapter: draft.chapter, content: draft.content })
        : await createNoteAction({ title: draft.title, subject: draft.subject, chapter: draft.chapter, content: draft.content, source: "manual" });
      if (!res.ok) { setError(res.error || "Could not save."); return; }
      setEditorOpen(false);
      window.location.reload();
    });
  }

  function remove(n: Note) {
    if (!confirm(`Delete “${n.title}”? This cannot be undone.`)) return;
    startTransition(async () => {
      const res = await deleteNoteAction(n.id);
      if (!res.ok) setError(res.error || "Could not delete.");
      else window.location.reload();
    });
  }

  function autoAssets(n: Note) {
    setError(null);
    startTransition(async () => {
      const res = await deriveNoteAssetsAction(n.id);
      if (!res.ok) { setError(res.error || "Could not generate study assets."); return; }
      setAssets({ kind: "auto", markdown: res.data!.markdown, summary: res.data!.summary, flashcards: res.data!.flashcards, questions: res.data!.questions });
    });
  }

  function aiSummary(n: Note) {
    if (!aiConfigured) { setError("AI summary needs a provider key. Auto notes (extractive) works without one."); return; }
    setError(null);
    startTransition(async () => {
      const res = await aiSummarizeNoteAction(n.id, false);
      if (!res.ok) { setError(res.error || "Could not summarise."); return; }
      setAssets({ kind: "ai", markdown: res.data!.summary });
    });
  }

  function appendSummary() {
    if (!selected || !assets) return;
    startTransition(async () => {
      const res = await updateNoteAction({ id: selected.id, title: selected.title, subject: selected.subject, chapter: selected.chapter, content: `${selected.content}\n\n---\n\n## AI summary\n${assets.markdown}` });
      if (!res.ok) { setError(res.error || "Could not append."); return; }
      setAssets(null);
      setNoteMsg("Summary appended to your note.");
      window.location.reload();
    });
  }

  async function runOcr() {
    const file = fileRef.current?.files?.[0];
    if (!file) { setOcrError("Choose an image first."); return; }
    setOcrBusy(true);
    setOcrError(null);
    const fd = new FormData();
    fd.append("image", file);
    const res = await ocrImageAction(fd);
    setOcrBusy(false);
    if (!res.ok) { setOcrError(res.error || "OCR failed."); return; }
    setOcrText(res.data!.text);
  }

  function useOcrText() {
    setDraft({ title: "", subject: subjects[0] || "General", chapter: "", content: ocrText });
    setOcrOpen(false);
    setEditorOpen(true);
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="chip"><NotebookPen className="h-3 w-3" /> Notes organiser</span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">One home for everything you learn.</h1>
          <p className="mt-1 text-sm text-muted">Subject notebooks, chapter structure, auto flashcards, OCR handwriting and PDF export.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setOcrOpen(true)} className="btn-ghost"><Camera className="h-4 w-4" /> Scan handwriting</button>
          <button onClick={openNew} className="btn-primary"><Plus className="h-4 w-4" /> New note</button>
        </div>
      </header>

      {error ? <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-200"><AlertCircle className="h-4 w-4" /> {error}<button onClick={() => setError(null)} className="ml-auto"><X className="h-3.5 w-3.5" /></button></div> : null}
      {noteMsg ? <p className="rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-3 py-2 text-xs text-emerald-200">{noteMsg}</p> : null}

      <div className="grid gap-4 lg:grid-cols-[330px_1fr]">
        <section className="card flex max-h-[calc(100dvh-220px)] flex-col overflow-hidden p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search every note…" className="input !pl-9" aria-label="Search notes" />
          </div>
          <div className="mt-2 flex gap-1 overflow-x-auto pb-1 no-scrollbar">
            {subjectOptions.slice(0, 8).map((s) => (
              <button key={s} onClick={() => setSubject(s)} className={cn("shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold", subject === s ? "border-violet-400/60 bg-violet-500/20 text-violet-100" : "border-line/60 text-muted")}>{s}</button>
            ))}
          </div>
          <div className="mt-2 flex-1 space-y-1 overflow-y-auto">
            {filtered.length === 0 ? <p className="py-8 text-center text-xs text-muted">No notes match.</p> : filtered.map((n) => (
              <button key={n.id} onClick={() => setSelected(n)} className={cn("w-full rounded-xl border px-3 py-2.5 text-left transition-colors", selected?.id === n.id ? "border-violet-400/50 bg-violet-500/10" : "border-transparent hover:bg-white/5")}>
                <p className="truncate text-xs font-semibold">{n.title}</p>
                <p className="mt-0.5 truncate text-[10px] text-muted">{n.subject}{n.chapter ? ` · ${n.chapter}` : ""} · {fmtDate(n.updated_at, { day: "numeric", month: "short" })}</p>
              </button>
            ))}
          </div>
          <div className="mt-2 border-t border-line/50 pt-2">
            <p className="px-1 text-[9px] uppercase tracking-wider text-muted">{notes.length} notes · {new Set(notes.map((n) => n.subject)).size} notebooks</p>
          </div>
        </section>

        <section className="card min-h-[420px] p-5">
          {!selected ? (
            <EmptyState icon={<FileText className="h-5 w-5" />} title="Your first note starts here" description="Paste a lecture summary, type class notes, or scan a handwritten page. Then turn it into flashcards." action={<button onClick={openNew} className="btn-primary btn-sm">Create a note</button>} />
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2"><span className="chip !text-[9px]">{selected.subject}</span>{selected.chapter ? <span className="text-[10px] text-muted">{selected.chapter}</span> : null}<span className="text-[10px] text-muted">Updated {fmtDate(selected.updated_at)}</span></div>
                  <h2 className="mt-2 text-xl font-bold">{selected.title}</h2>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button onClick={() => openEdit(selected)} className="btn-ghost btn-sm"><Pencil className="h-3.5 w-3.5" /> Edit</button>
                  <a href={`/api/notes/${selected.id}/pdf`} className="btn-ghost btn-sm"><Download className="h-3.5 w-3.5" /> PDF</a>
                  <button onClick={() => remove(selected)} className="btn-danger btn-sm !px-2" aria-label="Delete note"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
              <div className="mt-4 max-h-[50vh] overflow-y-auto rounded-xl border border-line/40 bg-black/10 p-4">
                <Markdown content={selected.content} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-line/50 pt-3">
                <button onClick={() => autoAssets(selected)} disabled={busy} className="btn-primary btn-sm"><Wand2 className="h-3.5 w-3.5" /> Auto notes & quiz</button>
                <button onClick={() => aiSummary(selected)} disabled={busy} className={cn("btn-ghost btn-sm", !aiConfigured && "opacity-60")}><Sparkles className="h-3.5 w-3.5" /> AI summary {!aiConfigured ? "(setup)" : ""}</button>
                <span className="ml-auto self-center text-[10px] text-muted">{selected.content.split(/\s+/).length} words</span>
              </div>
            </>
          )}
        </section>
      </div>

      <Modal open={editorOpen} onClose={() => setEditorOpen(false)} title={draft.id ? "Edit note" : "New note"} description="Use markdown headings and bullets — they export beautifully to PDF." wide>
        <form onSubmit={saveNote} className="space-y-3">
          <div><label className="label" htmlFor="ntitle">Title</label><input id="ntitle" required value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="input" placeholder="e.g. Ray Optics — reflection rules" /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label" htmlFor="nsubject">Subject</label><input id="nsubject" required list="subject-list" value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} className="input" /><datalist id="subject-list">{subjects.map((s) => <option key={s} value={s} />)}</datalist></div>
            <div><label className="label" htmlFor="nchapter">Chapter (optional)</label><input id="nchapter" value={draft.chapter} onChange={(e) => setDraft({ ...draft, chapter: e.target.value })} className="input" /></div>
          </div>
          <div><label className="label" htmlFor="ncontent">Note</label><textarea id="ncontent" required rows={10} value={draft.content} onChange={(e) => setDraft({ ...draft, content: e.target.value })} className="input" placeholder={"## Key idea\n- point one\n- point two"} /></div>
          <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} {draft.id ? "Save changes" : "Save note · +8 XP"}</button>
        </form>
      </Modal>

      <Modal open={ocrOpen} onClose={() => setOcrOpen(false)} title="Scan handwritten notes" description="OCR uses a vision-capable AI provider. It never invents text — illegible parts are marked." wide>
        <div className="space-y-3">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line/70 bg-white/[0.02] px-4 py-6 text-center">
            <ImageIcon className="h-7 w-7 text-violet-300" />
            <p className="mt-2 text-sm font-semibold">PNG, JPG or WebP · up to 4 MB</p>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="mt-3 block w-full max-w-xs text-xs text-muted file:mr-2 file:rounded-lg file:border-0 file:bg-violet-500/20 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-violet-200" />
            <button onClick={runOcr} disabled={ocrBusy} className="btn-primary btn-sm mt-3">{ocrBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Extract text</button>
            <p className="mt-2 text-[10px] text-muted">Requires OPENAI_API_KEY (vision). Without it, type or paste the text manually.</p>
          </div>
          {ocrError ? <p className="flex items-start gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/10 p-2 text-[11px] text-rose-200"><AlertCircle className="mt-0.5 h-3.5 w-3.5" /> {ocrError}</p> : null}
          {ocrText ? (
            <div>
              <label className="label" htmlFor="ocrtext">Extracted text</label>
              <textarea id="ocrtext" value={ocrText} onChange={(e) => setOcrText(e.target.value)} rows={8} className="input" />
              <button onClick={useOcrText} className="btn-primary btn-sm mt-2 w-full"><BookOpen className="h-3.5 w-3.5" /> Turn into a note</button>
            </div>
          ) : null}
        </div>
      </Modal>

      <Modal open={!!assets} onClose={() => setAssets(null)} title={assets?.kind === "ai" ? "AI revision summary" : "Auto-generated from your note"} description="Derived only from the text you wrote — nothing invented." wide>
        {assets ? (
          <div className="space-y-4">
            {assets.kind === "auto" ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-line/50 bg-white/[0.02] p-3"><p className="label-text">Summary</p><p className="mt-1 text-[11px] leading-relaxed text-muted">{assets.summary || "Add more text for a richer summary."}</p></div>
                <div className="rounded-xl border border-line/50 bg-white/[0.02] p-3"><p className="label-text">Flashcards</p><div className="mt-1 max-h-40 space-y-1.5 overflow-y-auto">{assets.flashcards?.length ? assets.flashcards.map((f, i) => <div key={i} className="text-[11px]"><p className="font-medium">{f.front}</p><p className="text-muted">{f.back}</p></div>) : <p className="text-[11px] text-muted">Add definitions or longer sentences to generate cards.</p>}</div></div>
              </div>
            ) : null}
            <div className="max-h-[45vh] overflow-y-auto rounded-xl border border-line/40 bg-black/10 p-3"><Markdown content={assets.markdown} /></div>
            {assets.kind === "ai" ? <button onClick={appendSummary} disabled={busy} className="btn-primary w-full">Append to note</button> : null}
            {assets.kind === "auto" && assets.questions?.length ? <p className="text-[10px] text-muted">Practice questions are included in the markdown above and can be attempted from the Games Arena using your formula bank.</p> : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
