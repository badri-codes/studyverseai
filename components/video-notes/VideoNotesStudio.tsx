"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  AlertCircle, AudioLines, Check, ChevronRight, Clock3, Download, FileAudio, FileText, FileVideo,
  Loader2, NotebookPen, Play, Sparkles, Trash2, Upload, Video, Wand2, X,
} from "lucide-react";
import {
  deleteMaterialAction, polishMaterialNotesAction, processMaterialAction, saveTranscriptAction, uploadMaterialAction,
} from "@/app/actions/materials";
import type { Material } from "@/lib/types";
import { cn, EmptyState, Markdown } from "@/components/ui/Primitives";
import { fmtDate } from "@/lib/format";

const STATUS: Record<string, { label: string; tone: string }> = {
  uploaded: { label: "Uploaded", tone: "!border-violet-400/30 !bg-violet-400/10 !text-violet-200" },
  processing: { label: "Transcribing…", tone: "!border-amber-400/30 !bg-amber-400/10 !text-amber-200" },
  ready: { label: "Notes ready", tone: "!border-emerald-400/30 !bg-emerald-400/10 !text-emerald-200" },
  "ready-ai": { label: "AI notes", tone: "!border-cyan-400/30 !bg-cyan-400/10 !text-cyan-200" },
  error: { label: "Needs attention", tone: "!border-rose-400/30 !bg-rose-400/10 !text-rose-200" },
};

export function VideoNotesStudio({
  materials: initial, ai, sttConfigured,
}: {
  materials: Material[];
  ai: { configured: boolean; provider: string | null; model: string | null; limit: number };
  sttConfigured: boolean;
}) {
  const [materials, setMaterials] = useState(initial);
  const [selectedId, setSelectedId] = useState(initial[0]?.id ?? null);
  const selected = materials.find((m) => m.id === selectedId) ?? null;
  const [tab, setTab] = useState<"notes" | "transcript">("notes");
  const [transcript, setTranscript] = useState(selected?.transcript ?? "");
  const [showAi, setShowAi] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTranscript(selected?.transcript ?? "");
    setShowAi(true);
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  const transcribed = materials.filter((m) => m.transcript).length;
  const notesReady = materials.filter((m) => m.notes || m.ai_notes).length;
  const aiPolished = materials.filter((m) => m.ai_notes).length;

  function say(text: string) {
    setNotice(text);
    setTimeout(() => setNotice(null), 3600);
  }

  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const file = fd.get("file");
    if (!(file instanceof File) || file.size === 0) { setError("Choose a video, audio file or transcript first."); return; }
    setUploading(true);
    const res = await uploadMaterialAction(fd);
    setUploading(false);
    if (!res.ok) { setError(res.error || "Could not upload that file."); return; }
    window.location.reload();
  }

  function process() {
    if (!selected) return;
    setError(null);
    startTransition(async () => {
      const res = await processMaterialAction(selected.id);
      if (!res.ok) { setError(res.error || "Transcription failed."); return; }
      say("Transcribed with timestamps. Extractive notes generated.");
      window.location.reload();
    });
  }

  function saveTranscript() {
    if (!selected) return;
    setError(null);
    startTransition(async () => {
      const res = await saveTranscriptAction({ materialId: selected.id, transcript });
      if (!res.ok) { setError(res.error || "Could not save the transcript."); return; }
      setMaterials((prev) => prev.map((m) => (m.id === selected.id ? { ...m, transcript, status: "ready" } : m)));
      say("Transcript saved and notes generated.");
      window.location.reload();
    });
  }

  function polish() {
    if (!selected) return;
    setError(null);
    startTransition(async () => {
      const res = await polishMaterialNotesAction(selected.id);
      if (!res.ok) { setError(res.error || "Could not generate AI notes."); return; }
      setMaterials((prev) => prev.map((m) => (m.id === selected.id ? { ...m, ai_notes: res.data!.notes, status: "ready-ai" } : m)));
      setShowAi(true);
      say("AI study notes generated. Extractive notes remain available.");
    });
  }

  function remove() {
    if (!selected) return;
    if (!confirm(`Delete “${selected.title}” and its generated notes?`)) return;
    startTransition(async () => {
      const res = await deleteMaterialAction(selected.id);
      if (!res.ok) { setError(res.error || "Could not delete."); return; }
      window.location.reload();
    });
  }

  function downloadTranscript() {
    if (!selected?.transcript) return;
    const blob = new Blob([selected.transcript], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selected.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-transcript.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const content = selected ? (showAi && selected.ai_notes ? selected.ai_notes : selected.notes) : "";
  const fileUrl = selected?.filename ? `/api/materials/${selected.id}/file` : null;

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="chip"><Video className="h-3 w-3" /> Video → Notes</span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Turn a lecture into revision gold.</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">Upload a recording or paste a real transcript. Speech-to-text uses Whisper only when configured; notes are extractive and grounded in the words actually spoken.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className={cn("chip !px-2 !text-[10px]", sttConfigured ? "!border-emerald-400/30 !bg-emerald-400/10 !text-emerald-200" : "!border-amber-400/30 !bg-amber-400/10 !text-amber-200")}>
            <AudioLines className="h-3 w-3" /> {sttConfigured ? "Whisper configured" : "STT needs a key"}
          </span>
          <span className={cn("chip !px-2 !text-[10px]", ai.configured ? "!border-emerald-400/30 !bg-emerald-400/10 !text-emerald-200" : "!border-line/60 !text-muted")}>
            <Sparkles className="h-3 w-3" /> {ai.configured ? "AI polish live" : "AI polish off"}
          </span>
        </div>
      </header>

      {error ? <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-200"><AlertCircle className="h-4 w-4" /> {error}<button onClick={() => setError(null)} className="ml-auto" aria-label="Dismiss"><X className="h-3.5 w-3.5" /></button></div> : null}
      {notice ? <p className="animate-pop rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-3 py-2 text-xs font-medium text-emerald-200">{notice}</p> : null}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Uploads", value: materials.length, hint: "Video, audio, transcript", icon: FileVideo },
          { label: "Transcribed", value: transcribed, hint: "Real words only", icon: AudioLines },
          { label: "Notes ready", value: notesReady, hint: "Extractive + AI", icon: NotebookPen },
          { label: "AI polished", value: aiPolished, hint: ai.configured ? `${ai.limit} daily AI limit` : "Add a key", icon: Sparkles },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card p-3.5">
              <div className="flex items-center justify-between gap-2"><span className="label-text">{stat.label}</span><Icon className="h-4 w-4 text-violet-300" /></div>
              <p className="mt-1 text-xl font-extrabold">{stat.value}</p>
              <p className="text-[10px] text-muted">{stat.hint}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[330px_1fr]">
        <section className="space-y-4">
          <form onSubmit={upload} className="card p-4">
            <h2 className="text-sm font-bold">Upload a lecture</h2>
            <p className="mt-0.5 text-[10px] text-muted">MP4, WebM, MP3, WAV, M4A or a .txt/.srt/.vtt transcript · max 24 MB.</p>
            <input
              ref={fileRef}
              name="file"
              type="file"
              accept="video/*,audio/*,.txt,.srt,.vtt"
              className="mt-3 block w-full text-xs text-muted file:mr-2 file:rounded-lg file:border-0 file:bg-violet-500/20 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-violet-200"
            />
            <input name="title" placeholder="Title (optional)" className="input mt-2" aria-label="Upload title" />
            <button type="submit" disabled={uploading} className="btn-primary btn-sm mt-2 w-full">
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Upload
            </button>
            <p className="mt-2 text-[9px] leading-relaxed text-muted">Text-like files are processed immediately on the server. Video and audio need transcription (Whisper) or a pasted transcript.</p>
          </form>

          <section className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line/50 px-4 py-3">
              <h2 className="text-sm font-bold">Your library</h2>
              <span className="text-[10px] text-muted">{materials.length} item{materials.length === 1 ? "" : "s"}</span>
            </div>
            <div className="max-h-[52vh] space-y-1 overflow-y-auto p-2">
              {materials.length === 0 ? (
                <p className="px-3 py-8 text-center text-xs text-muted">Nothing uploaded yet. Start with a short lecture clip.</p>
              ) : materials.map((m) => {
                const status = STATUS[m.status] || STATUS.uploaded;
                return (
                  <button key={m.id} onClick={() => setSelectedId(m.id)} className={cn("w-full rounded-xl border px-3 py-2.5 text-left transition-colors", selectedId === m.id ? "border-violet-400/50 bg-violet-500/10" : "border-transparent hover:bg-white/5")}>
                    <div className="flex items-center gap-2">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/5 text-violet-300">{m.kind === "video" ? <FileVideo className="h-3.5 w-3.5" /> : m.kind === "audio" ? <FileAudio className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold">{m.title}</p>
                        <p className="truncate text-[9px] text-muted">{fmtDate(m.created_at, { day: "numeric", month: "short" })} · {m.notes || m.transcript ? "content ready" : "waiting"}</p>
                      </div>
                      <ChevronRight className={cn("h-3.5 w-3.5 shrink-0 text-muted transition-transform", selectedId === m.id && "rotate-90 text-violet-300")} />
                    </div>
                    <div className="mt-1.5 flex items-center gap-1.5 pl-9">
                      <span className={cn("chip !px-1.5 !py-0 !text-[8px]", status.tone)}>{status.label}</span>
                      {m.ai_notes ? <span className="chip !border-cyan-400/30 !bg-cyan-400/10 !px-1.5 !py-0 !text-[8px] !text-cyan-200">AI</span> : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </section>

        <section className="card min-h-[560px] p-5">
          {!selected ? (
            <div className="flex min-h-[520px] items-center justify-center">
              <EmptyState icon={<Video className="h-5 w-5" />} title="Select an upload" description="Upload a lecture or transcript on the left, then generate notes, flashcards and practice questions from the real content." />
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={cn("chip !px-2 !py-0.5 !text-[9px]", (STATUS[selected.status] || STATUS.uploaded).tone)}>{(STATUS[selected.status] || STATUS.uploaded).label}</span>
                    <span className="text-[10px] capitalize text-muted">{selected.kind}</span>
                    <span className="text-[10px] text-muted">{fmtDate(selected.created_at)}</span>
                  </div>
                  <h2 className="mt-2 truncate text-xl font-bold">{selected.title}</h2>
                  <p className="text-[10px] text-muted">{selected.filename || "No stored file"} {selected.mime ? `· ${selected.mime}` : ""}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button onClick={process} disabled={busy || !sttConfigured} title={sttConfigured ? "Transcribe with Whisper" : "OPENAI_API_KEY required"} className={cn("btn-ghost btn-sm", !sttConfigured && "opacity-50")}>
                    {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <AudioLines className="h-3.5 w-3.5" />} Transcribe
                  </button>
                  <button onClick={polish} disabled={busy || !selected.transcript} className={cn("btn-ghost btn-sm", !selected.transcript && "opacity-50")}>
                    <Sparkles className="h-3.5 w-3.5" /> AI notes
                  </button>
                  <a href={`/api/materials/${selected.id}/pdf`} className="btn-ghost btn-sm"><Download className="h-3.5 w-3.5" /> PDF</a>
                  <button onClick={remove} className="btn-danger btn-sm !px-2" aria-label="Delete upload"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>

              {selected.error ? <p className="mt-3 flex items-start gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/10 p-2 text-[11px] text-rose-200"><AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {selected.error}</p> : null}

              {selected.kind === "video" && fileUrl ? (
                <video controls preload="metadata" src={fileUrl} className="mt-3 max-h-64 w-full rounded-xl border border-line/50 bg-black/40" />
              ) : selected.kind === "audio" && fileUrl ? (
                <audio controls preload="metadata" src={fileUrl} className="mt-3 w-full" />
              ) : null}

              {!selected.transcript ? (
                <div className="mt-3 rounded-2xl border border-dashed border-line/70 bg-white/[0.02] p-4">
                  <div className="flex items-start gap-2">
                    <Wand2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" />
                    <div>
                      <p className="text-xs font-semibold">No transcript yet — no notes can be invented.</p>
                      <p className="mt-0.5 text-[10px] leading-relaxed text-muted">
                        {sttConfigured ? "Use Transcribe to run Whisper on the uploaded audio/video, or paste a transcript you already have." : "Automatic speech-to-text requires OPENAI_API_KEY in .env (server-side). Paste an existing transcript below to generate notes immediately."}
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}

              {selected.transcript ? (
                <>
                  <div className="mt-3 flex gap-1 rounded-xl border border-line/50 bg-white/[0.02] p-1">
                    {[
                      { key: "notes", label: "Study notes" },
                      { key: "transcript", label: "Transcript" },
                    ].map((t) => (
                      <button key={t.key} onClick={() => setTab(t.key as "notes" | "transcript")} className={cn("flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold", tab === t.key ? "bg-violet-500/20 text-violet-100" : "text-muted hover:text-ink")}>{t.label}</button>
                    ))}
                  </div>

                  {tab === "notes" ? (
                    <div className="mt-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex gap-1">
                          <button onClick={() => setShowAi(false)} disabled={!selected.notes} className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold", !showAi ? "border-violet-400/50 bg-violet-500/15 text-violet-200" : "border-line/60 text-muted")}>Extractive notes</button>
                          <button onClick={() => setShowAi(true)} disabled={!selected.ai_notes} className={cn("rounded-full border px-2 py-0.5 text-[10px] font-semibold", showAi && selected.ai_notes ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200" : "border-line/60 text-muted")}>AI study notes</button>
                        </div>
                        {selected.ai_notes ? <span className="text-[9px] text-cyan-300">AI notes available</span> : null}
                      </div>
                      <div className="mt-2 max-h-[46vh] overflow-y-auto rounded-xl border border-line/50 bg-black/15 p-4">
                        {content ? <Markdown content={content} /> : <p className="py-8 text-center text-xs text-muted">Upload a transcript or transcribe an audio file to generate notes.</p>}
                      </div>
                      {selected.transcript ? (
                        <div className="mt-2 flex flex-wrap gap-2">
                          <button onClick={downloadTranscript} className="btn-ghost btn-sm"><Download className="h-3.5 w-3.5" /> Transcript .txt</button>
                          <a href={`/api/materials/${selected.id}/pdf`} className="btn-ghost btn-sm"><FileText className="h-3.5 w-3.5" /> Export notes PDF</a>
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <div className="mt-3">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] text-muted">{selected.transcript.split(/\s+/).filter(Boolean).length} words · timestamps appear when the transcriber returns them</p>
                        <button onClick={downloadTranscript} className="text-[10px] font-semibold text-violet-300">Download</button>
                      </div>
                      <div className="mt-2 max-h-[44vh] overflow-y-auto rounded-xl border border-line/50 bg-black/15 p-3 font-mono text-[11px] leading-relaxed text-muted">
                        {selected.transcript.split("\n").map((line, i) => {
                          const stamp = line.match(/^\[(\d{2}:\d{2}(?::\d{2})?)\]\s*(.*)$/);
                          return (
                            <p key={i} className="mb-1 flex gap-2">
                              {stamp ? <span className="shrink-0 text-violet-300">{stamp[1]}</span> : null}
                              <span>{stamp ? stamp[2] : line}</span>
                            </p>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              ) : null}

              <div className="mt-4 border-t border-line/50 pt-3">
                <label htmlFor="manual-transcript" className="label">Paste or edit transcript</label>
                <textarea id="manual-transcript" rows={5} value={transcript} onChange={(e) => setTranscript(e.target.value)} className="input font-mono text-[11px]" placeholder={"[00:00] Today we are looking at the laws of motion...\n[01:12] The first law says an object stays at rest..."} />
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button onClick={saveTranscript} disabled={busy || transcript.trim().length < 40} className="btn-primary btn-sm">{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Save transcript & notes</button>
                  <button onClick={process} disabled={busy || !sttConfigured} className={cn("btn-ghost btn-sm", !sttConfigured && "opacity-50")}><Play className="h-3.5 w-3.5" /> Try Whisper</button>
                  <span className="text-[9px] text-muted">Minimum 40 characters. One topic per line works best.</span>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/10 to-transparent p-4">
        <p className="flex items-center gap-2 text-xs font-bold text-violet-200"><Clock3 className="h-4 w-4" /> Honest limits</p>
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
          Whisper accepts up to 25 MB per request and can time out on long files. If a transcript has no timestamps, none are invented. Extractive notes quote and compress your own words;
          AI-polished notes are generated only when a provider key is configured and can still make mistakes, so verify anything exam-critical.
        </p>
      </section>
    </div>
  );
}
