"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  AlertCircle, BookOpen, Check, Clipboard, Download, Headphones, Loader2, Music4, Pause, Play,
  Repeat, Sparkles, Square, Wand2, X, Zap,
} from "lucide-react";
import { aiLyricsAction } from "@/app/actions/ai";
import { MUSIC_STYLES } from "@/lib/content";
import { composeLyrics } from "@/lib/lyrics";
import type { Formula } from "@/lib/types";
import { cn, EmptyState } from "@/components/ui/Primitives";

type Song = { title: string; lyrics: string; rhyme: string; source: "composer" | "ai"; style: string };

export function MusicStudio({
  formulas, ai, initialTopic, initialContent,
}: {
  formulas: Formula[];
  ai: { configured: boolean; provider: string | null; model: string | null; limit: number };
  initialTopic: string;
  initialContent: string;
}) {
  const [topic, setTopic] = useState(initialTopic);
  const [content, setContent] = useState(initialContent);
  const [style, setStyle] = useState<string>("rap");
  const [song, setSong] = useState<Song | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<"idle" | "speaking" | "paused">("idle");
  const [repeat, setRepeat] = useState(false);
  const [rate, setRate] = useState(0.92);
  const [speechSupported, setSpeechSupported] = useState<boolean | null>(null);
  const repeatRef = useRef(repeat);
  repeatRef.current = repeat;

  useEffect(() => {
    setSpeechSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => { try { window.speechSynthesis?.cancel(); } catch { /* ignore */ } };
  }, []);

  function compose() {
    setError(null);
    if (!topic.trim()) { setError("Give your song a topic first."); return; }
    if (!content.trim()) { setError("Add the facts, formula or definition you want to remember."); return; }
    const result = composeLyrics(topic.trim(), content.trim(), style);
    setSong({ title: result.title, lyrics: result.lines, rhyme: result.rhyme, source: "composer", style });
    setNotice("Composed offline with the built-in lyric engine. Read it aloud, then try to sing it from memory.");
  }

  function writeWithAi() {
    setError(null);
    setNotice(null);
    if (!topic.trim() || !content.trim()) { setError("Add a topic and some content first."); return; }
    startTransition(async () => {
      const res = await aiLyricsAction({ topic: topic.trim(), content: content.trim(), style: style as "rap" | "pop" | "motivational" | "slow" | "rhyme" | "jingle" });
      if (!res.ok) { setError(res.error || "Could not write the song."); return; }
      setSong({ title: res.data!.title, lyrics: res.data!.lyrics, rhyme: res.data!.rhyme, source: "ai", style });
      setNotice(`${res.data!.source === "ai" ? "AI-written" : "Composed"} lyrics ready. Facts are grounded in the content you provided.`);
    });
  }

  function stop() {
    try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    setState("idle");
  }

  function speak() {
    if (!song) return;
    if (!speechSupported) { setError("This browser does not support speech playback. You can still read or download the lyrics."); return; }
    try {
      window.speechSynthesis.cancel();
      const text = song.lyrics.replace(/\[[^\]]+\]/g, ". ").replace(/\n+/g, ". ").replace(/\s+/g, " ").trim();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = rate;
      utter.pitch = 1.02;
      utter.onend = () => {
        if (repeatRef.current) {
          setState("idle");
          setTimeout(() => speakRef.current?.(), 700);
        } else {
          setState("idle");
        }
      };
      utter.onerror = () => setState("idle");
      window.speechSynthesis.speak(utter);
      setState("speaking");
    } catch {
      setError("Speech playback could not start. Try Chrome or Edge, or read the lyrics aloud yourself.");
    }
  }

  const speakRef = useRef<(() => void) | null>(null);
  speakRef.current = speak;

  function pauseResume() {
    if (!speechSupported) return;
    if (state === "speaking") { window.speechSynthesis.pause(); setState("paused"); }
    else if (state === "paused") { window.speechSynthesis.resume(); setState("speaking"); }
  }

  function download() {
    if (!song) return;
    const blob = new Blob([`${song.title}\n\n${song.lyrics}\n\nMnemonic rhyme:\n${song.rhyme}\n\nGenerated in STUDYVERSE AI.`], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${song.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copy() {
    if (!song) return;
    try { await navigator.clipboard.writeText(`${song.title}\n\n${song.lyrics}\n\nRhyme:\n${song.rhyme}`); setNotice("Lyrics copied to clipboard."); }
    catch { setError("Clipboard access was blocked. Select and copy the text manually."); }
  }

  function applyFormula(f: Formula) {
    setTopic(f.name);
    setContent(`${f.expression}. ${f.meaning}${f.trick ? ` Memory trick: ${f.trick}` : ""}`);
    setSong(null);
    setNotice(`Loaded ${f.name} from the Formula Vault.`);
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="chip"><Music4 className="h-3 w-3" /> Music Studio</span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Turn the syllabus into a song.</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">Compose lyrics offline, write with AI when configured, and hear them read aloud with your browser's speech engine. No fake audio files — just your device speaking.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {ai.configured ? <span className="chip !border-emerald-400/30 !bg-emerald-400/10 !text-emerald-200"><Sparkles className="h-3 w-3" /> AI lyrics live</span> : <span className="chip !border-amber-400/30 !bg-amber-400/10 !text-amber-200">Offline composer ready</span>}
          <span className="chip !px-2 !text-[10px]">{MUSIC_STYLES.length} styles</span>
        </div>
      </header>

      {error ? <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-200"><AlertCircle className="h-4 w-4" /> {error}<button onClick={() => setError(null)} className="ml-auto" aria-label="Dismiss"><X className="h-3.5 w-3.5" /></button></div> : null}
      {notice ? <p className="animate-pop rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-3 py-2 text-xs font-medium text-emerald-200">{notice}</p> : null}

      <div className="grid gap-4 xl:grid-cols-[1.05fr_1fr]">
        <section className="card p-5">
          <h2 className="text-sm font-bold">1. Pick a style</h2>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {MUSIC_STYLES.map((s) => (
              <button key={s.key} onClick={() => setStyle(s.key)} className={cn("rounded-xl border p-2.5 text-left transition-colors", style === s.key ? "border-violet-400/60 bg-violet-500/15" : "border-line/60 bg-white/[0.02] hover:border-violet-400/40")}>
                <span className="text-lg">{s.emoji}</span>
                <span className="mt-1 block text-[11px] font-semibold">{s.name}</span>
                <span className="mt-0.5 block text-[9px] leading-snug text-muted">{s.description}</span>
              </button>
            ))}
          </div>

          <h2 className="mt-5 text-sm font-bold">2. Give it the facts</h2>
          <div className="mt-2 space-y-3">
            <div>
              <label htmlFor="music-topic" className="label">Topic</label>
              <input id="music-topic" value={topic} onChange={(e) => setTopic(e.target.value)} className="input" placeholder="e.g. Quadratic formula or Photosynthesis" />
            </div>
            <div>
              <label htmlFor="music-content" className="label">Content to memorise</label>
              <textarea id="music-content" rows={6} value={content} onChange={(e) => setContent(e.target.value)} className="input" placeholder="Paste the exact definitions, formula, steps or facts. The composer only uses what you give it." />
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button onClick={compose} className="btn-primary flex-1"><Wand2 className="h-4 w-4" /> Compose offline</button>
              <button onClick={writeWithAi} disabled={pending || !ai.configured} className={cn("btn-ghost flex-1", !ai.configured && "opacity-60")}>
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Write with AI
              </button>
            </div>
            {!ai.configured ? <p className="text-[10px] text-amber-200/80">AI lyrics need a provider key in .env. The built-in composer works fully offline and never invents facts.</p> : <p className="text-[10px] text-muted">AI will use {ai.provider} · {ai.model}. Daily limit {ai.limit}.</p>}
          </div>

          <div className="mt-5 border-t border-line/50 pt-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Quick load from Formula Vault</h2>
              <span className="text-[10px] text-muted">{formulas.length} formulas</span>
            </div>
            <div className="mt-2 flex max-h-40 flex-wrap gap-1.5 overflow-y-auto pr-1">
              {formulas.slice(0, 40).map((f) => (
                <button key={f.id} onClick={() => applyFormula(f)} className="max-w-full truncate rounded-full border border-line/60 px-2.5 py-1 text-[10px] text-muted hover:border-violet-400/40 hover:text-ink" title={`${f.subject} · ${f.name}`}>{f.name}</button>
              ))}
            </div>
          </div>
        </section>

        <section className="card flex min-h-[520px] flex-col p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold">3. Your song</h2>
            {song ? <span className={cn("chip !px-2 !text-[9px]", song.source === "ai" ? "!border-emerald-400/30 !bg-emerald-400/10 !text-emerald-200" : "!border-violet-400/30 !bg-violet-400/10 !text-violet-200")}>{song.source === "ai" ? "AI-written" : "Composer"}</span> : null}
          </div>

          {!song ? (
            <div className="flex flex-1 items-center justify-center">
              <EmptyState
                icon={<Headphones className="h-5 w-5" />}
                title="No lyrics yet"
                description="Pick a style, add the facts you need to remember, then compose. A 12–20 line earworm beats a page of rereading."
              />
            </div>
          ) : (
            <>
              <div className="mt-2">
                <h3 className="text-lg font-extrabold leading-tight">{song.title}</h3>
                <p className="text-[10px] capitalize text-muted">{song.style.replace("-", " ")} · {song.lyrics.split("\n").filter(Boolean).length} lines</p>
              </div>

              <div className="mt-3 max-h-[42vh] flex-1 overflow-y-auto whitespace-pre-wrap rounded-xl border border-line/50 bg-black/20 p-4 text-[12px] leading-relaxed text-ink/90">
                {song.lyrics}
              </div>

              <div className="mt-3 rounded-xl border border-violet-400/20 bg-violet-500/5 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-violet-200">Mnemonic rhyme</p>
                <p className="mt-1 whitespace-pre-wrap text-[11px] leading-relaxed text-muted">{song.rhyme || "No rhyme generated."}</p>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button onClick={state === "idle" ? speak : pauseResume} className="btn-primary btn-sm">
                  {state === "speaking" ? <><Pause className="h-3.5 w-3.5" /> Pause</> : state === "paused" ? <><Play className="h-3.5 w-3.5" /> Resume</> : <><Play className="h-3.5 w-3.5" /> Read aloud</>}
                </button>
                <button onClick={stop} disabled={state === "idle"} className="btn-ghost btn-sm"><Square className="h-3.5 w-3.5" /> Stop</button>
                <button onClick={() => setRepeat((r) => !r)} className={cn("btn-ghost btn-sm", repeat && "!border-violet-400/50 !bg-violet-500/15 !text-violet-200")} aria-pressed={repeat}><Repeat className="h-3.5 w-3.5" /> Loop</button>
                <button onClick={copy} className="btn-ghost btn-sm"><Clipboard className="h-3.5 w-3.5" /> Copy</button>
                <button onClick={download} className="btn-ghost btn-sm"><Download className="h-3.5 w-3.5" /> .txt</button>
              </div>

              <div className="mt-2 flex items-center gap-2">
                <span className="text-[10px] text-muted">Speed</span>
                <input type="range" min={0.6} max={1.3} step={0.05} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="h-1 flex-1 accent-violet-400" aria-label="Speech speed" />
                <span className="w-8 text-right text-[10px] font-semibold">{rate.toFixed(2)}×</span>
              </div>

              {!speechSupported ? <p className="mt-2 text-[10px] text-amber-200/80">Speech playback is unavailable in this browser. Download the lyrics and read them aloud.</p> : <p className="mt-2 text-[10px] text-muted">Playback uses your browser's built-in text-to-speech. No audio file is generated or stored.</p>}
            </>
          )}
        </section>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { icon: BookOpen, title: "Read, don't reread", text: "Sing the lines once with the lyrics, then try a verse from memory. Retrieval is what makes it stick." },
          { icon: Zap, title: "One song, one concept", text: "Keep each track to a single formula or process. Two ideas in one chorus blur together." },
          { icon: Check, title: "Facts stay sacred", text: "The offline composer reuses your exact wording. AI mode is instructed to stay grounded, but always check the final lyrics." },
        ].map((tip) => {
          const Icon = tip.icon;
          return (
            <div key={tip.title} className="rounded-2xl border border-line/60 bg-white/[0.025] p-4">
              <p className="flex items-center gap-2 text-xs font-bold"><Icon className="h-4 w-4 text-violet-300" /> {tip.title}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">{tip.text}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
