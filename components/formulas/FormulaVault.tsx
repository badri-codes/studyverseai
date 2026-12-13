"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertCircle, Brain, Check, ChevronDown, GraduationCap, Lightbulb, Music4, RotateCcw, Search, Sigma,
  Sparkles, Target, Trophy, X,
} from "lucide-react";
import { reviewFormulaAction } from "@/app/actions/formulas";
import { saveQuizResultAction } from "@/app/actions/study";
import type { Formula, FormulaProgress } from "@/lib/types";
import { cn, EmptyState, ProgressRing } from "@/components/ui/Primitives";

type Item = { formula: Formula; progress: FormulaProgress | null };

export function FormulaVault({ items: initial, today }: { items: Item[]; today: string }) {
  const [items, setItems] = useState(initial);
  const [tab, setTab] = useState<"review" | "browse" | "quiz" | "weak">("review");
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [pending, startTransition] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("All");
  const [openId, setOpenId] = useState<string | null>(null);

  const due = items.filter((i) => !i.progress || i.progress.due_date <= today);
  const weak = items.filter((i) => (i.progress?.lapses ?? 0) >= 1).sort((a, b) => (b.progress?.lapses ?? 0) - (a.progress?.lapses ?? 0));
  const mastered = items.filter((i) => (i.progress?.reps ?? 0) >= 2).length;
  const subjects = ["All", ...Array.from(new Set(items.map((i) => i.formula.subject)))];
  const filtered = items.filter((i) => (subject === "All" || i.formula.subject === subject) && (!search || `${i.formula.name} ${i.formula.chapter} ${i.formula.expression}`.toLowerCase().includes(search.toLowerCase())));
  const deck = due.length ? due : items;
  const current = deck[index % Math.max(1, deck.length)];

  function review(result: "remembered" | "hard" | "forgot") {
    if (!current) return;
    const f = current.formula;
    const optimistic: FormulaProgress = {
      user_id: current.progress?.user_id ?? "", formula_id: f.id, due_date: today,
      interval_days: result === "forgot" ? 1 : result === "hard" ? Math.max(1, Math.round((current.progress?.interval_days || 1) * 1.2)) : 3,
      ease: 2.5, reps: (current.progress?.reps ?? 0) + (result === "forgot" ? 0 : 1), lapses: (current.progress?.lapses ?? 0) + (result === "forgot" ? 1 : 0),
      last_result: result, updated_at: new Date().toISOString(),
    };
    setItems((prev) => prev.map((i) => (i.formula.id === f.id ? { ...i, progress: optimistic } : i)));
    setRevealed(false);
    setIndex((i) => i + 1);
    startTransition(async () => {
      const res = await reviewFormulaAction({ formulaId: f.id, result });
      if (!res.ok) { setMsg(res.error || "Could not save that review."); return; }
      setMsg(result === "remembered" ? "Locked in · +6 XP" : result === "hard" ? "Scheduled sooner · +3 XP" : "No shame — it's back tomorrow.");
      setItems((prev) => prev.map((i) => (i.formula.id === f.id ? { ...i, progress: { ...optimistic, due_date: res.data!.due, interval_days: res.data!.interval, reps: res.data!.reps } } : i)));
      setTimeout(() => setMsg(null), 2200);
    });
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="chip"><Sigma className="h-3 w-3" /> Formula Vault</span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Remember it at the right time.</h1>
          <p className="mt-1 text-sm text-muted">Spaced repetition (SM-2 style). Recall first, then reveal. Weak formulas return sooner.</p>
        </div>
        <Link href="/music" className="btn-ghost"><Music4 className="h-4 w-4" /> Turn a formula into a song</Link>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "In the vault", value: items.length, icon: Sigma, accent: "text-violet-300" },
          { label: "Due now", value: due.length, icon: RotateCcw, accent: "text-amber-300" },
          { label: "Mastered", value: mastered, icon: Trophy, accent: "text-emerald-300" },
          { label: "Weak spots", value: weak.length, icon: Target, accent: "text-rose-300" },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="card p-3.5">
              <div className="flex items-center justify-between"><span className="label-text">{s.label}</span><Icon className={cn("h-4 w-4", s.accent)} /></div>
              <p className="mt-1 text-xl font-extrabold">{s.value}</p>
            </div>
          );
        })}
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-xl border border-line/50 bg-white/[0.02] p-1 no-scrollbar">
        {[
          { key: "review", label: "Daily review", count: due.length },
          { key: "browse", label: "Browse all", count: items.length },
          { key: "quiz", label: "Formula quiz", count: 0 },
          { key: "weak", label: "Difficult", count: weak.length },
        ].map((t) => (
          <button key={t.key} onClick={() => { setTab(t.key as typeof tab); setRevealed(false); }} className={cn("flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors", tab === t.key ? "bg-violet-500/20 text-violet-100" : "text-muted hover:text-ink")}>
            {t.label}{t.count ? <span className="rounded-full bg-white/10 px-1.5 text-[9px]">{t.count}</span> : null}
          </button>
        ))}
      </div>

      {tab === "review" ? (
        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <section className="card p-5">
            {!current ? <EmptyState icon={<Sigma className="h-5 w-5" />} title="The vault is empty" description="No formulas available." /> : (
              <>
                <div className="flex items-center justify-between text-[11px] text-muted">
                  <span>{deck.length} cards in today's queue</span>
                  <span>{index % deck.length + 1} / {deck.length}</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-cyan-300" style={{ width: `${((index % deck.length + 1) / deck.length) * 100}%` }} /></div>

                <div className="mt-5 rounded-2xl border border-line/60 bg-gradient-to-br from-violet-500/10 to-transparent p-5 text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">{current.formula.subject} · {current.formula.chapter}</p>
                  <h2 className="mt-2 text-lg font-bold">{current.formula.name}</h2>
                  {revealed ? (
                    <>
                      <p className="mt-4 rounded-xl border border-violet-400/20 bg-black/20 px-3 py-4 font-mono text-lg leading-relaxed">{current.formula.expression}</p>
                      <p className="mt-3 text-xs leading-relaxed text-muted">{current.formula.meaning}</p>
                      {current.formula.trick ? <p className="mt-2 text-[11px] text-amber-200"><Lightbulb className="mr-1 inline h-3 w-3" /> {current.formula.trick}</p> : null}
                      {current.formula.example ? <p className="mt-1 text-[11px] text-muted"><strong className="text-ink/80">Example:</strong> {current.formula.example}</p> : null}
                    </>
                  ) : (
                    <button onClick={() => setRevealed(true)} className="mt-5 flex h-28 w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line/70 text-muted transition-colors hover:border-violet-400/40 hover:text-ink">
                      <Brain className="h-6 w-6" /> <span className="text-xs font-medium">Try to recall it first</span><span className="text-[10px]">Tap to reveal</span>
                    </button>
                  )}
                </div>

                {revealed ? (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <button onClick={() => review("forgot")} disabled={pending} className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-2 py-2.5 text-[11px] font-semibold text-rose-200 hover:bg-rose-400/20"><X className="mx-auto mb-1 h-4 w-4" /> Forgot</button>
                    <button onClick={() => review("hard")} disabled={pending} className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-2 py-2.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-400/20"><Sparkles className="mx-auto mb-1 h-4 w-4" /> Shaky</button>
                    <button onClick={() => review("remembered")} disabled={pending} className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-2 py-2.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-400/20"><Check className="mx-auto mb-1 h-4 w-4" /> Got it</button>
                  </div>
                ) : null}
                {msg ? <p className="mt-2 animate-pop text-center text-[11px] font-semibold text-violet-300">{msg}</p> : null}
              </>
            )}
          </section>

          <section className="card p-5">
            <h2 className="text-sm font-bold">How this works</h2>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted">Each successful recall pushes the next review further away (1 → 3 → ~7 → ~17 days). A “forgot” resets it to tomorrow, so tricky formulas come back quickly without crowding everything else.</p>
            <div className="mt-3 flex justify-center"><ProgressRing value={items.length ? Math.round((mastered / items.length) * 100) : 0} size={116} stroke={9}><span className="text-[9px] uppercase tracking-wider text-muted">Retention</span><span className="text-xl font-extrabold">{items.length ? Math.round((mastered / items.length) * 100) : 0}%</span></ProgressRing></div>
            <div className="mt-3 rounded-xl border border-line/50 bg-white/[0.02] p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Most forgotten</p>
              {weak.slice(0, 3).map((w) => <p key={w.formula.id} className="mt-1 truncate text-[11px]">{w.formula.name} <span className="text-rose-300">· {w.progress?.lapses}×</span></p>)}
              {!weak.length ? <p className="mt-1 text-[11px] text-muted">Nothing has slipped yet. Keep reviewing.</p> : null}
            </div>
          </section>
        </div>
      ) : null}

      {tab === "browse" ? (
        <section className="card p-4 sm:p-5">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search formulas, chapters…" className="input !pl-9" /></div>
            <select value={subject} onChange={(e) => setSubject(e.target.value)} className="input sm:max-w-[200px]">{subjects.map((s) => <option key={s}>{s}</option>)}</select>
          </div>
          <div className="mt-3 divide-y divide-line/30">
            {filtered.length === 0 ? <p className="py-8 text-center text-sm text-muted">No formulas match that search.</p> : filtered.map(({ formula, progress }) => (
              <div key={formula.id}>
                <button onClick={() => setOpenId(openId === formula.id ? null : formula.id)} className="flex w-full items-center gap-3 py-3 text-left">
                  <span className={cn("h-2 w-2 shrink-0 rounded-full", !progress ? "bg-white/25" : (progress.reps >= 2 ? "bg-emerald-400" : progress.lapses > 0 ? "bg-rose-400" : "bg-amber-400"))} />
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{formula.name}</p><p className="text-[10px] text-muted">{formula.subject} · {formula.chapter}</p></div>
                  <span className="hidden max-w-[220px] truncate font-mono text-[11px] text-violet-200 sm:block">{formula.expression}</span>
                  <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted transition-transform", openId === formula.id && "rotate-180")} />
                </button>
                {openId === formula.id ? (
                  <div className="mb-3 rounded-xl border border-line/50 bg-white/[0.02] p-3">
                    <p className="rounded-lg bg-black/20 p-2 font-mono text-xs text-violet-100">{formula.expression}</p>
                    <p className="mt-2 text-[11px] text-muted">{formula.meaning}</p>
                    {formula.trick ? <p className="mt-1 text-[11px] text-amber-200"><Lightbulb className="mr-1 inline h-3 w-3" /> {formula.trick}</p> : null}
                    {formula.example ? <p className="mt-1 text-[11px] text-muted">{formula.example}</p> : null}
                    <div className="mt-2 flex items-center gap-3 text-[10px] text-muted">
                      <span>{progress ? `${progress.reps} recalls · ${progress.lapses} lapses` : "Not reviewed yet"}</span>
                      <Link href={`/music?topic=${encodeURIComponent(formula.name)}&content=${encodeURIComponent(formula.expression + " — " + formula.meaning)}`} className="font-semibold text-violet-300">Make a song</Link>
                    </div>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {tab === "quiz" ? <FormulaQuiz items={items} onDone={() => undefined} /> : null}

      {tab === "weak" ? (
        <section className="card p-5">
          <h2 className="text-sm font-bold">Formulas that keep slipping</h2>
          <p className="text-[11px] text-muted">Sorted by the number of times you reported forgetting them.</p>
          <div className="mt-3 space-y-2">
            {weak.length === 0 ? <EmptyState icon={<GraduationCap className="h-5 w-5" />} title="No weak formulas logged" description="Review a few cards and mark the tricky ones 'Forgot'. They'll appear here." /> : weak.map(({ formula, progress }) => (
              <div key={formula.id} className="rounded-xl border border-rose-400/20 bg-rose-400/5 p-3">
                <div className="flex items-start justify-between gap-2"><div><p className="text-sm font-semibold">{formula.name}</p><p className="font-mono text-[11px] text-violet-200">{formula.expression}</p></div><span className="chip !border-rose-400/30 !bg-rose-400/10 !text-[9px] !text-rose-200">{progress?.lapses}× forgotten</span></div>
                <p className="mt-1.5 text-[11px] text-muted">{formula.trick || formula.meaning}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function FormulaQuiz({ items, onDone }: { items: Item[]; onDone: () => void }) {
  const questions = useMemo(() => {
    const pool = [...items].sort(() => Math.random() - 0.5).slice(0, 5);
    return pool.map(({ formula }) => {
      const others = items.filter((i) => i.formula.id !== formula.id).sort(() => Math.random() - 0.5).slice(0, 3).map((i) => i.formula.expression);
      const options = [formula.expression, ...others].sort(() => Math.random() - 0.5);
      return { formula, options, answer: options.indexOf(formula.expression) };
    });
  }, [items]);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [xp, setXp] = useState(0);
  const [pending, startTransition] = useTransition();
  const q = questions[index];

  function pick(i: number) {
    if (chosen !== null) return;
    setChosen(i);
    if (i === q.answer) setScore((s) => s + 1);
  }

  function next() {
    if (index + 1 >= questions.length) {
      setDone(true);
      onDone();
      startTransition(async () => {
        const res = await saveQuizResultAction({ kind: "practice", subject: "Formula vault", total: questions.length, score, duration: 0, details: [] });
        if (res.ok) setXp(res.data?.xp ?? 0);
      });
      return;
    }
    setIndex((i) => i + 1);
    setChosen(null);
  }

  if (!questions.length) return <EmptyState icon={<Sigma className="h-5 w-5" />} title="No formulas to quiz" description="Add formulas to the vault first." />;
  if (done) {
    return (
      <section className="card mx-auto max-w-lg p-6 text-center">
        <Trophy className="mx-auto h-10 w-10 text-amber-300" />
        <h2 className="mt-3 text-xl font-extrabold">{score}/{questions.length} formulas recognised</h2>
        <p className="mt-1 text-sm text-muted">+{xp || "…"} XP · your review queue has been updated.</p>
        <div className="mt-4 flex gap-2"><button onClick={() => window.location.reload()} className="btn-primary flex-1">New quiz</button><Link href="/dashboard" className="btn-ghost flex-1">Dashboard</Link></div>
      </section>
    );
  }
  return (
    <section className="card mx-auto max-w-2xl p-5">
      <div className="flex justify-between text-[11px] text-muted"><span>Question {index + 1}/{questions.length}</span><span>{q.formula.subject}</span></div>
      <h2 className="mt-4 text-base font-bold">Which expression belongs to <span className="text-violet-300">{q.formula.name}</span>?</h2>
      <div className="mt-4 grid gap-2">
        {q.options.map((o, i) => (
          <button key={i} onClick={() => pick(i)} disabled={chosen !== null} className={cn("rounded-xl border px-3 py-3 text-left font-mono text-xs transition-colors",
            chosen === null ? "border-line/60 bg-white/[0.02] hover:border-violet-400/50" : i === q.answer ? "border-emerald-400/60 bg-emerald-400/15" : i === chosen ? "border-rose-400/60 bg-rose-400/15" : "border-line/40 opacity-40")}>{o}</button>
        ))}
      </div>
      {chosen !== null ? (
        <>
          <p className={cn("mt-3 text-xs font-semibold", chosen === q.answer ? "text-emerald-300" : "text-rose-300")}>{chosen === q.answer ? "Correct." : "Not this one."}</p>
          <p className="mt-1 text-[11px] text-muted">{q.formula.meaning}</p>
          <button onClick={next} disabled={pending} className="btn-primary mt-4 w-full">{index + 1 >= questions.length ? "See result" : "Next question"}</button>
        </>
      ) : null}
    </section>
  );
}
