"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle, BookMarked, Bot, Check, Copy, Feather, HelpCircle, Layers, Lightbulb, ListOrdered, Loader2, Mic,
  MicOff, Plus, Send, Settings, Shapes, Sparkles, Trash2, Volume2,
} from "lucide-react";
import { askTutorAction, deleteChatAction } from "@/app/actions/ai";
import { createNoteAction } from "@/app/actions/notes";
import type { ChatMessage } from "@/lib/types";
import { Markdown, cn } from "@/components/ui/Primitives";
import { EXPLAIN_MODES } from "@/lib/content";

const MODE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  simple: Feather, examples: Lightbulb, steps: ListOrdered, story: BookOpenIcon, diagram: Shapes, test: HelpCircle,
};

function BookOpenIcon({ className }: { className?: string }) {
  return <Layers className={className} />;
}

export function TutorChat({
  user,
  ai,
  chats,
  chatId,
  initialMessages,
  materials,
  used,
  initialQuestion,
}: {
  user: { name: string; grade: string | null; language: string; weak: string[] };
  ai: { configured: boolean; provider: string | null; model: string | null; limit: number };
  chats: { id: string; title: string; created_at: string }[];
  chatId: string | null;
  initialMessages: ChatMessage[];
  materials: { id: string; title: string }[];
  used: number;
  initialQuestion: string;
}) {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [activeChat, setActiveChat] = useState(chatId);
  const [input, setInput] = useState(initialQuestion);
  const [mode, setMode] = useState<string | null>(null);
  const [materialId, setMaterialId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usage, setUsage] = useState({ used, limit: ai.limit });
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<unknown>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  useEffect(() => {
    if (!initialQuestion) return;
    setInput(initialQuestion);
  }, [initialQuestion]);

  const suggestions = [
    `Explain ${user.weak[0] || "a tricky topic"} like I'm hearing it for the first time`,
    "Give me a 5-question quiz on my hardest chapter",
    "I have an exam in 3 days — make a last-minute revision plan",
    "Why is my answer wrong? Show me the step I missed",
    "Explain this formula with a real-life example",
    "Summarise my uploaded lecture into revision notes",
  ];

  async function send(text: string, modeOverride?: string | null, visible?: string) {
    const message = text.trim();
    if (!message || loading) return;
    if (!ai.configured) {
      setError("The AI tutor isn't configured yet. Follow the setup card below to add a provider key.");
      return;
    }
    setLoading(true);
    setError(null);
    setNotice(null);
    const optimistic: ChatMessage = { id: `tmp-${Date.now()}`, role: "user", content: visible || message, created_at: new Date().toISOString() };
    setMessages((prev) => [...prev, optimistic]);
    setInput("");
    try {
      const res = await askTutorAction({
        message,
        chatId: activeChat ?? undefined,
        mode: (modeOverride ?? mode ?? undefined) as "simple" | "examples" | "steps" | "story" | "diagram" | "test" | undefined,
        materialId: materialId || undefined,
      });
      if (!res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
        setError(res.error || "The tutor could not answer just now.");
        return;
      }
      setActiveChat(res.data!.chatId);
      setUsage({ used: res.data!.used, limit: res.data!.limit });
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: "assistant", content: res.data!.answer, created_at: new Date().toISOString() }]);
      if (!activeChat) router.replace(`/tutor?chat=${res.data!.chatId}`);
      router.refresh();
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function explainAgain(m: string) {
    const lastUser = [...messages].reverse().find((x) => x.role === "user");
    if (!lastUser) { setMode(m); return; }
    setMode(m);
    const label = EXPLAIN_MODES.find((x) => x.key === m)?.label ?? m;
    send(lastUser.content.replace(/\n\n\[Requested explanation mode:.*?\]$/s, ""), m, `↻ ${label}`);
  }

  function startListening() {
    if (listening) {
      (recognitionRef.current as { stop?: () => void } | null)?.stop?.();
      setListening(false);
      return;
    }
    const w = window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) { setError("Voice input isn't supported in this browser. Try Chrome or Edge."); return; }
    const rec = new SR() as {
      lang: string; interimResults: boolean; continuous: boolean;
      onresult: (e: { results: { 0: { transcript: string } }[] }) => void;
      onerror: () => void; onend: () => void; start: () => void; stop: () => void;
    };
    rec.lang = user.language === "Hindi" ? "hi-IN" : user.language === "Bengali" ? "bn-IN" : "en-IN";
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e) => {
      const transcript = Array.from(e.results).map((r) => r[0].transcript).join(" ");
      setInput(transcript);
    };
    rec.onerror = () => { setListening(false); setError("Voice capture failed. You can type instead."); };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  }

  async function copyMessage(m: ChatMessage) {
    try {
      await navigator.clipboard.writeText(m.content);
      setCopiedId(m.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch { setError("Clipboard access was blocked by the browser."); }
  }

  async function saveAnswer(m: ChatMessage) {
    const res = await createNoteAction({ title: m.content.slice(0, 70) || "Tutor explanation", subject: "Tutor", chapter: "", content: m.content, source: "tutor" });
    setNotice(res.ok ? "Saved to your Notes." : res.error || "Could not save the note.");
    setTimeout(() => setNotice(null), 2500);
  }

  function speak(text: string) {
    if (typeof window === "undefined" || !window.speechSynthesis) { setError("Speech playback isn't supported in this browser."); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[#*`_>]/g, ""));
    u.rate = 0.95;
    u.lang = user.language === "Hindi" ? "hi-IN" : "en-IN";
    window.speechSynthesis.speak(u);
  }

  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");

  return (
    <div className="grid gap-4 lg:grid-cols-[270px_1fr]">
      <aside className="card hidden h-[calc(100dvh-150px)] flex-col p-3 lg:flex">
        <div className="flex items-center justify-between px-1 pb-2">
          <p className="label-text">Conversations</p>
          <Link href="/tutor" className="rounded-lg p-1.5 text-muted hover:bg-white/10 hover:text-ink" aria-label="New conversation"><Plus className="h-4 w-4" /></Link>
        </div>
        <div className="no-scrollbar flex-1 space-y-1 overflow-y-auto">
          {chats.length === 0 ? <p className="px-2 py-6 text-center text-xs text-muted">No conversations yet. Ask your first question.</p> : null}
          {chats.map((c) => (
            <div key={c.id} className={cn("group flex items-center gap-1 rounded-xl px-2 py-2", activeChat === c.id ? "bg-violet-500/15" : "hover:bg-white/5")}>
              <Link href={`/tutor?chat=${c.id}`} className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium">{c.title}</p>
                <p className="text-[10px] text-muted">{new Date(c.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</p>
              </Link>
              <form action={async () => {
                await deleteChatAction(c.id);
                if (activeChat === c.id) { setMessages([]); setActiveChat(null); }
                router.refresh();
              }}>
                <button type="submit" className="hidden rounded p-1 text-muted hover:text-rose-300 group-hover:block" aria-label="Delete conversation"><Trash2 className="h-3 w-3" /></button>
              </form>
            </div>
          ))}
        </div>
        <div className="mt-2 rounded-xl border border-line/50 bg-white/[0.03] p-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Daily AI usage</p>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-cyan-300" style={{ width: `${Math.min(100, (usage.used / Math.max(1, usage.limit)) * 100)}%` }} />
          </div>
          <p className="mt-1 text-[10px] text-muted">{usage.used} / {usage.limit} messages</p>
        </div>
      </aside>

      <section className="card flex h-[calc(100dvh-115px)] min-h-[560px] flex-col overflow-hidden !p-0 lg:h-[calc(100dvh-150px)]">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line/50 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 text-white">
              <Bot className="h-4.5 w-4.5 h-5 w-5" />
              <span className={cn("absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[rgb(var(--surface))]", ai.configured ? "bg-emerald-400" : "bg-amber-400")} />
            </span>
            <div>
              <p className="text-sm font-bold">Sage <span className="ml-1 text-[10px] font-medium text-muted">AI teacher</span></p>
              <p className="text-[10px] text-muted">{ai.configured ? `${ai.provider} · ${ai.model}` : "Provider not connected"} · replies in {user.language}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/settings#ai" className="rounded-lg border border-line/60 px-2 py-1 text-[10px] font-semibold text-muted hover:text-ink"><Settings className="mr-1 inline h-3 w-3" /> AI setup</Link>
            {lastAssistant ? <button onClick={() => speak(lastAssistant.content)} className="rounded-lg border border-line/60 p-1.5 text-muted hover:text-ink" aria-label="Read last answer aloud"><Volume2 className="h-3.5 w-3.5" /></button> : null}
          </div>
        </header>

        {!ai.configured ? (
          <div className="border-b border-amber-400/20 bg-amber-400/10 px-4 py-2.5 text-[11px] text-amber-100">
            <AlertCircle className="mr-1 inline h-3.5 w-3.5" /> Live AI is off. Add a provider key in <code className="rounded bg-black/20 px-1">.env</code> (see the setup card below). Everything else in STUDYVERSE still works.
          </div>
        ) : null}

        <div className="flex-1 space-y-4 overflow-y-auto px-3 py-4 sm:px-5">
          {messages.length === 0 && !loading ? (
            <div className="mx-auto max-w-xl py-4 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-blue-500 text-white shadow-glow"><Sparkles className="h-6 w-6" /></span>
              <h2 className="mt-3 text-lg font-bold">Hi {user.name.split(" ")[0]}, what should we make click today?</h2>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-muted">Ask about any topic, paste a problem, upload a lecture, or pick a starter below. I can explain the same idea six different ways.</p>
              <div className="mt-4 grid gap-2 text-left sm:grid-cols-2">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => send(s)} disabled={!ai.configured} className="rounded-xl border border-line/60 bg-white/[0.03] p-2.5 text-left text-[11px] leading-snug text-muted transition-colors hover:border-violet-400/40 hover:text-ink disabled:opacity-50">
                    {s}
                  </button>
                ))}
              </div>
              {!ai.configured ? <ConfigCard /> : null}
            </div>
          ) : null}

          {messages.map((m) => (
            <div key={m.id} className={cn("flex gap-2.5", m.role === "user" ? "justify-end" : "justify-start")}>
              {m.role === "assistant" ? (
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 text-white"><Bot className="h-3.5 w-3.5" /></span>
              ) : null}
              <div className={cn("max-w-[86%] rounded-2xl px-3.5 py-2.5", m.role === "user" ? "bg-violet-600 text-white" : "border border-line/50 bg-white/[0.035]")}>
                {m.role === "assistant" ? <Markdown content={m.content} /> : <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.content}</p>}
                <div className={cn("mt-1.5 flex items-center gap-2", m.role === "user" ? "justify-end text-white/60" : "text-muted")}>
                  <span className="text-[9px]">{new Date(m.created_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>
                  {m.role === "assistant" ? (
                    <>
                      <button onClick={() => copyMessage(m)} className="rounded p-0.5 hover:text-ink" aria-label="Copy answer">{copiedId === m.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}</button>
                      <button onClick={() => saveAnswer(m)} className="rounded p-0.5 hover:text-ink" aria-label="Save answer to notes"><BookMarked className="h-3 w-3" /></button>
                      <button onClick={() => speak(m.content)} className="rounded p-0.5 hover:text-ink" aria-label="Read aloud"><Volume2 className="h-3 w-3" /></button>
                    </>
                  ) : null}
                </div>
              </div>
            </div>
          ))}

          {loading ? (
            <div className="flex items-center gap-2 text-xs text-muted"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Sage is thinking through your syllabus…</div>
          ) : null}
          {error ? <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-200"><AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}</div> : null}
          {notice ? <p className="animate-pop text-center text-[11px] font-semibold text-emerald-300">{notice}</p> : null}
          {!ai.configured && messages.length > 0 && !error ? <ConfigCard /> : null}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-line/50 bg-[rgb(var(--surface))]/60 p-3">
          <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {EXPLAIN_MODES.map((m) => {
              const Icon = MODE_ICONS[m.key] || Sparkles;
              return (
                <button key={m.key} onClick={() => (messages.some((x) => x.role === "user") ? explainAgain(m.key) : setMode(m.key))} disabled={loading} className={cn("flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold transition-colors", mode === m.key ? "border-violet-400/60 bg-violet-500/20 text-violet-100" : "border-line/60 text-muted hover:text-ink", !messages.some((x) => x.role === "user") && "opacity-90")}>
                  <Icon className="h-3 w-3" /> {m.label}
                </button>
              );
            })}
          </div>
          {materials.length ? (
            <div className="mb-2 flex items-center gap-2">
              <label htmlFor="material" className="text-[10px] font-semibold uppercase tracking-wider text-muted">Ground in</label>
              <select id="material" value={materialId} onChange={(e) => setMaterialId(e.target.value)} className="input !w-auto max-w-[260px] !py-1.5 !text-[11px]">
                <option value="">My syllabus only</option>
                {materials.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
              </select>
            </div>
          ) : null}
          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
              rows={2}
              placeholder={ai.configured ? "Ask anything — maths, science, essays, exam strategy…" : "AI provider not configured — see setup below"}
              className="input max-h-36 min-h-[52px] flex-1 resize-none !py-2.5"
              aria-label="Your question"
            />
            <button onClick={startListening} className={cn("btn-ghost !px-3 !py-3", listening && "!border-rose-400/60 !text-rose-300")} aria-label={listening ? "Stop voice input" : "Ask by voice"} title="Voice input">
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <button onClick={() => send(input)} disabled={loading || !input.trim()} className="btn-primary !px-4 !py-3" aria-label="Send question">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </div>
          <p className="mt-1.5 text-[9px] text-muted">Sage can make mistakes. Check important facts against your textbook. Voice input uses your browser's speech service.</p>
        </div>
      </section>
    </div>
  );
}

function ConfigCard() {
  return (
    <div className="mt-4 rounded-2xl border border-amber-400/25 bg-amber-400/5 p-4 text-left">
      <p className="flex items-center gap-1.5 text-xs font-bold text-amber-200"><AlertCircle className="h-3.5 w-3.5" /> Connect a free AI provider</p>
      <ol className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-muted">
        <li>1. Get a free key from Groq, Google AI Studio (Gemini) or OpenRouter.</li>
        <li>2. Add one line to <code className="rounded bg-black/20 px-1">.env</code>: <code className="rounded bg-black/20 px-1">GROQ_API_KEY=…</code>, <code className="rounded bg-black/20 px-1">GEMINI_API_KEY=…</code> or <code className="rounded bg-black/20 px-1">OPENAI_API_KEY=…</code>.</li>
        <li>3. Restart <code className="rounded bg-black/20 px-1">npm run dev</code>. Keys stay on the server.</li>
      </ol>
      <p className="mt-2 text-[10px] text-muted">Until then, no AI answer is faked. The question bank, games, formulas, planner and focus tools all work without a key.</p>
    </div>
  );
}
