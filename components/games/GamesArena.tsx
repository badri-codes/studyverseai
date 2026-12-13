"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  AlertCircle, ArrowLeft, Check, Clock3, Coins, Crown, Flame, Gamepad2, Heart, Loader2, RotateCcw,
  Sparkles, Swords, Target, Timer, Trophy, X, Zap,
} from "lucide-react";
import { aiGenerateQuizAction } from "@/app/actions/ai";
import { saveQuizResultAction } from "@/app/actions/study";
import { GAME_DEFS } from "@/lib/content";
import type { Formula, GameQuestion, QuizAttempt } from "@/lib/types";
import { cn } from "@/components/ui/Primitives";

type Question = GameQuestion & { subject: string; topic?: string; difficulty?: string };

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function scramble(word: string): string {
  const letters = word.replace(/\s+/g, "").split("");
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  return letters.join("");
}

export function GamesArena({
  questions, formulas, subjects, xp, coins, attempts, ai,
}: {
  questions: Question[];
  formulas: Formula[];
  subjects: string[];
  xp: number;
  coins: number;
  attempts: { kind: string; subject: string; score: number; total: number; created_at: string }[];
  ai: { configured: boolean };
}) {
  const [game, setGame] = useState<string | null>(null);
  const [subject, setSubject] = useState("All");
  const [pool, setPool] = useState<Question[]>(questions);
  const [aiTopic, setAiTopic] = useState("");
  const [aiBusy, startAi] = useTransition();
  const [aiMsg, setAiMsg] = useState<string | null>(null);
  const [aiErr, setAiErr] = useState<string | null>(null);

  const subjectOptions = useMemo(() => {
    const set = new Set<string>();
    for (const s of subjects) set.add(s);
    for (const q of pool) set.add(q.subject);
    return ["All", ...Array.from(set)];
  }, [subjects, pool]);

  const filtered = useMemo(() => (subject === "All" ? pool : pool.filter((q) => q.subject === subject)), [pool, subject]);
  const formulaPool = useMemo(() => (subject === "All" ? formulas : formulas.filter((f) => f.subject === subject)), [formulas, subject]);
  const best = attempts.length ? Math.round((attempts.reduce((s, a) => s + (a.total ? (a.score / a.total) * 100 : 0), 0) / attempts.length)) : 0;

  function generateAi() {
    if (!aiTopic.trim()) { setAiErr("Enter a topic to generate questions on."); return; }
    setAiErr(null);
    startAi(async () => {
      const res = await aiGenerateQuizAction({ subject: subject === "All" ? "General" : subject, topic: aiTopic, count: 5 });
      if (!res.ok) { setAiErr(res.error || "Could not generate questions."); return; }
      setPool((prev) => [...res.data!.questions.map((q) => ({ ...q, subject: subject === "All" ? "AI practice" : subject })), ...prev]);
      setAiMsg(`${res.data!.questions.length} AI practice questions added to your pool.`);
      setAiTopic("");
    });
  }

  if (game) {
    return (
      <GameRunner
        game={game}
        questions={filtered}
        formulas={formulaPool.length >= 6 ? formulaPool : formulas}
        onExit={() => { setGame(null); window.location.reload(); }}
      />
    );
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="chip"><Gamepad2 className="h-3 w-3" /> Games arena</span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Study, but make it a victory lap.</h1>
          <p className="mt-1 text-sm text-muted">Questions from the built-in curriculum bank and your formula vault. Real answers, real XP.</p>
        </div>
        <div className="flex gap-2">
          <span className="chip"><Zap className="h-3 w-3" /> {xp.toLocaleString()} XP</span>
          <span className="chip !border-amber-400/30 !bg-amber-400/10 !text-amber-200"><Coins className="h-3 w-3" /> {coins}</span>
          <span className="chip !border-emerald-400/30 !bg-emerald-400/10 !text-emerald-200"><Target className="h-3 w-3" /> {best}% avg</span>
        </div>
      </header>

      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted">Arena</span>
          {subjectOptions.slice(0, 9).map((s) => (
            <button key={s} onClick={() => setSubject(s)} className={cn("rounded-full border px-2.5 py-1 text-[11px] font-medium", subject === s ? "border-violet-400/60 bg-violet-500/20 text-violet-100" : "border-line/60 text-muted hover:text-ink")}>{s}</button>
          ))}
        </div>
        <span className="text-[11px] text-muted">{filtered.length} questions · {formulaPool.length} formulas</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {GAME_DEFS.map((g) => (
          <div key={g.key} className="card card-hover group relative overflow-hidden p-5">
            <div className={cn("absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br opacity-20 blur-2xl", g.accent)} />
            <div className="flex items-start justify-between">
              <span className="text-3xl">{g.emoji}</span>
              <span className="rounded-full border border-line/60 px-2 py-0.5 text-[9px] font-semibold text-muted">~{g.minutes} min</span>
            </div>
            <h3 className="mt-3 text-base font-bold">{g.name}</h3>
            <p className="mt-1 min-h-[36px] text-xs leading-relaxed text-muted">{g.description}</p>
            <button
              onClick={() => setGame(g.key)}
              disabled={g.key !== "word-scramble" && g.key !== "memory-match" ? filtered.length < 4 : formulaPool.length < 4}
              className="btn-primary btn-sm mt-4 w-full"
            >
              Play {g.name}
            </button>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <section className="card p-5">
          <div className="flex items-center justify-between">
            <div><h2 className="text-sm font-bold">Generate a custom practice round</h2><p className="text-[11px] text-muted">Powered by your configured AI provider. Practice only — never predicted exam questions.</p></div>
            <Sparkles className="h-5 w-5 text-violet-300" />
          </div>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input value={aiTopic} onChange={(e) => setAiTopic(e.target.value)} placeholder={subject === "All" ? "e.g. Class 10 light reflection" : `e.g. a tricky ${subject} chapter`} className="input flex-1" />
            <button onClick={generateAi} disabled={aiBusy} className="btn-ghost">{aiBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Generate 5</button>
          </div>
          {!ai.configured ? <p className="mt-2 text-[10px] text-amber-200/80">AI generation needs a provider key. The 45-question bank and formula games still work.</p> : null}
          {aiMsg ? <p className="mt-2 text-[11px] font-medium text-emerald-300">{aiMsg}</p> : null}
          {aiErr ? <p className="mt-2 flex items-center gap-1 text-[11px] text-rose-300"><AlertCircle className="h-3 w-3" /> {aiErr}</p> : null}
        </section>

        <section className="card p-5">
          <h2 className="text-sm font-bold">Recent runs</h2>
          <div className="mt-2 space-y-1.5">
            {attempts.length === 0 ? <p className="py-4 text-center text-[11px] text-muted">No games yet. Pick an arena above.</p> : attempts.slice(0, 6).map((a, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border border-line/40 px-2.5 py-1.5">
                <span className="text-[11px] capitalize text-muted">{a.kind.replace("-", " ")} · {a.subject || "Mixed"}</span>
                <span className="text-[11px] font-bold text-violet-200">{a.score}/{a.total}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function GameRunner({ game, questions, formulas, onExit }: { game: string; questions: Question[]; formulas: Formula[]; onExit: () => void }) {
  const def = GAME_DEFS.find((g) => g.key === game)!;
  const [round, setRound] = useState(0);
  const [finished, setFinished] = useState(false);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={onExit} className="btn-ghost btn-sm"><ArrowLeft className="h-3.5 w-3.5" /> Arena</button>
        <span className="chip">{def.emoji} {def.name}</span>
      </div>
      {game === "memory-match" ? (
        <MemoryGame formulas={formulas} onDone={() => setFinished(true)} />
      ) : game === "fill-blank" ? (
        <FillBlankGame formulas={formulas} onDone={() => setFinished(true)} />
      ) : game === "word-scramble" ? (
        <ScrambleGame formulas={formulas} onDone={() => setFinished(true)} />
      ) : (
        <QuizGame questions={questions} mode={game as "quiz-battle" | "boss-battle" | "speed-test"} onDone={() => setFinished(true)} />
      )}
      {finished ? <div className="text-center text-[11px] text-muted">Result saved. <button onClick={onExit} className="font-semibold text-violet-300">Back to arena</button></div> : null}
      <p className="text-center text-[9px] text-muted">Round {round + 1} · Questions are drawn from your current subject filter.</p>
      <button className="sr-only" onClick={() => setRound(round + 1)}>next</button>
    </div>
  );
}

function ResultCard({ score, total, xp, coins, achievements, onReplay, onExit }: { score: number; total: number; xp: number; coins: number; achievements: string[]; onReplay: () => void; onExit: () => void }) {
  const pct = Math.round((score / Math.max(1, total)) * 100);
  return (
    <div className="card animate-pop p-6 text-center">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-violet-500 to-blue-500 text-white shadow-glow">
        {pct >= 80 ? <Trophy className="h-8 w-8" /> : pct >= 50 ? <Swords className="h-8 w-8" /> : <RotateCcw className="h-8 w-8" />}
      </div>
      <h2 className="mt-3 text-2xl font-extrabold">{pct >= 80 ? "Arena cleared!" : pct >= 50 ? "Solid run." : "Round logged."}</h2>
      <p className="mt-1 text-sm text-muted">{score} of {total} correct · {pct}%</p>
      <div className="mx-auto mt-4 grid max-w-xs grid-cols-2 gap-2">
        <div className="rounded-xl border border-line/50 bg-white/[0.03] p-2.5"><p className="text-[10px] text-muted">XP earned</p><p className="text-sm font-bold text-violet-300">+{xp}</p></div>
        <div className="rounded-xl border border-line/50 bg-white/[0.03] p-2.5"><p className="text-[10px] text-muted">Coins</p><p className="text-sm font-bold text-amber-300">+{coins}</p></div>
      </div>
      {achievements.length ? <p className="mt-3 text-xs font-semibold text-amber-200">🏆 {achievements.join(" · ")}</p> : null}
      <div className="mt-5 flex gap-2">
        <button onClick={onReplay} className="btn-primary flex-1">Play again</button>
        <button onClick={onExit} className="btn-ghost flex-1">Arena</button>
      </div>
    </div>
  );
}

function QuizGame({ questions, mode, onDone }: { questions: Question[]; mode: "quiz-battle" | "boss-battle" | "speed-test"; onDone: () => void }) {
  const count = mode === "boss-battle" ? 6 : mode === "speed-test" ? 12 : 5;
  const [set, setSet] = useState(() => shuffle(questions).slice(0, count));
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [chosen, setChosen] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [xp, setXp] = useState(0);
  const [earnedCoins, setEarnedCoins] = useState(0);
  const [achievements, setAchievements] = useState<string[]>([]);
  const [seconds, setSeconds] = useState(mode === "speed-test" ? 60 : 0);
  const [pending, startTransition] = useTransition();
  const savedRef = useRef(false);
  const startedRef = useRef(Date.now());
  const detailsRef = useRef<{ prompt: string; chosen: number; correct: number }[]>([]);

  useEffect(() => {
    if (mode !== "speed-test" || done) return;
    const id = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) { clearInterval(id); finish(score); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, done, score]);

  const q = set[index];

  function finish(finalScore: number) {
    if (savedRef.current) return;
    savedRef.current = true;
    setDone(true);
    onDone();
    startTransition(async () => {
      const res = await saveQuizResultAction({
        kind: mode, subject: q?.subject || "Mixed", total: count, score: finalScore,
        duration: Math.round((Date.now() - startedRef.current) / 1000),
        details: detailsRef.current.slice(0, 40),
      });
      if (res.ok) { setXp(res.data?.xp ?? 0); setEarnedCoins(res.data?.coins ?? 0); setAchievements((res.newAchievements ?? []).map((a) => a.name)); }
    });
  }

  function choose(i: number) {
    if (chosen !== null || done) return;
    setChosen(i);
    const correct = i === q.answer;
    detailsRef.current.push({ prompt: q.prompt.slice(0, 200), chosen: i, correct: q.answer });
    if (correct) setScore((s) => s + 1);
    else if (mode === "boss-battle") setHearts((h) => { const next = h - 1; if (next <= 0) setTimeout(() => finish(score), 900); return next; });
  }

  function next() {
    if (index + 1 >= set.length) { finish(score + (chosen === q.answer ? 0 : 0)); return; }
    setIndex((i) => i + 1);
    setChosen(null);
  }

  function restart() {
    setSet(shuffle(questions).slice(0, count));
    setIndex(0); setScore(0); setHearts(3); setChosen(null); setDone(false); setXp(0); setEarnedCoins(0); setAchievements([]); setSeconds(mode === "speed-test" ? 60 : 0);
    savedRef.current = false; startedRef.current = Date.now(); detailsRef.current = [];
  }

  if (done) {
    return <ResultCard score={score} total={count} xp={xp} coins={earnedCoins} achievements={achievements} onReplay={restart} onExit={() => window.location.reload()} />;
  }

  const progress = ((index + (chosen !== null ? 1 : 0)) / Math.max(1, count)) * 100;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[11px] text-muted">
          <span>Q{index + 1}/{count}</span>
          {mode === "boss-battle" ? <span className="flex gap-0.5">{Array.from({ length: 3 }).map((_, i) => <Heart key={i} className={cn("h-3.5 w-3.5", i < hearts ? "fill-rose-500 text-rose-500" : "text-white/15")} />)}</span> : null}
        </div>
        {mode === "speed-test" ? <span className={cn("flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold", seconds <= 10 ? "bg-rose-500/20 text-rose-200" : "bg-white/5 text-muted")}><Timer className="h-3.5 w-3.5" /> {seconds}s</span> : <span className="text-[10px] text-muted">{q.subject}</span>}
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-cyan-300 transition-all" style={{ width: `${progress}%` }} /></div>

      <h2 className="mt-5 text-base font-bold leading-snug sm:text-lg">{q.prompt}</h2>
      <div className="mt-4 grid gap-2">
        {q.options.map((opt, i) => {
          const state = chosen === null ? "idle" : i === q.answer ? "correct" : i === chosen ? "wrong" : "dim";
          return (
            <button key={i} onClick={() => choose(i)} disabled={chosen !== null} className={cn("flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm transition-all",
              state === "idle" && "border-line/60 bg-white/[0.02] hover:border-violet-400/50 hover:bg-violet-500/10",
              state === "correct" && "border-emerald-400/60 bg-emerald-400/15 text-emerald-100",
              state === "wrong" && "border-rose-400/60 bg-rose-400/15 text-rose-100",
              state === "dim" && "border-line/40 opacity-45")}>
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg border border-current/20 text-[10px] font-bold">{String.fromCharCode(65 + i)}</span>
              <span className="flex-1">{opt}</span>
              {state === "correct" ? <Check className="h-4 w-4" /> : state === "wrong" ? <X className="h-4 w-4" /> : null}
            </button>
          );
        })}
      </div>

      {chosen !== null ? (
        <div className="mt-4 animate-slideUp rounded-xl border border-line/60 bg-white/[0.03] p-3">
          <p className={cn("text-xs font-bold", chosen === q.answer ? "text-emerald-300" : "text-rose-300")}>{chosen === q.answer ? "Correct." : `Not quite — the answer is ${String.fromCharCode(65 + q.answer)}.`}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">{q.explanation || `${q.options[q.answer]} is the correct choice.`}</p>
        </div>
      ) : null}

      {chosen !== null ? (
        <button onClick={next} disabled={pending} className="btn-primary mt-4 w-full">{index + 1 >= set.length ? "See result" : "Next question"}</button>
      ) : null}
    </div>
  );
}

function MemoryGame({ formulas, onDone }: { formulas: Formula[]; onDone: () => void }) {
  const pairs = useMemo(() => shuffle(formulas).slice(0, 6).map((f) => ({ id: f.id, a: f.name, b: f.expression.length > 60 ? f.expression.slice(0, 57) + "…" : f.expression, subject: f.subject })), [formulas]);
  const cards = useMemo(() => shuffle(pairs.flatMap((p) => [{ key: `${p.id}-a`, pair: p.id, text: p.a, kind: "name" }, { key: `${p.id}-b`, pair: p.id, text: p.b, kind: "expr" }])), [pairs]);
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [xp, setXp] = useState(0);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (done) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [done]);

  useEffect(() => {
    if (flipped.length !== 2) return;
    const [a, b] = flipped;
    const ca = cards.find((c) => c.key === a)!;
    const cb = cards.find((c) => c.key === b)!;
    setMoves((m) => m + 1);
    if (ca.pair === cb.pair) {
      setMatched((m) => [...m, ca.pair]);
      setFlipped([]);
    } else {
      const id = setTimeout(() => setFlipped([]), 750);
      return () => clearTimeout(id);
    }
  }, [flipped, cards]);

  useEffect(() => {
    if (matched.length === 6 && !done) {
      setDone(true);
      onDone();
      if (!saved) {
        setSaved(true);
        startTransition(async () => {
          const res = await saveQuizResultAction({ kind: "memory-match", subject: "Formula match", total: 6, score: 6, duration: seconds, details: [] });
          if (res.ok) setXp(res.data?.xp ?? 0);
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matched, done]);

  function flip(key: string) {
    if (flipped.length >= 2 || flipped.includes(key) || matched.includes(cards.find((c) => c.key === key)!.pair)) return;
    setFlipped((f) => [...f, key]);
  }

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between"><p className="text-sm font-bold">Match each formula to its name</p><span className="flex items-center gap-1 text-[11px] text-muted"><Clock3 className="h-3 w-3" /> {seconds}s · {moves} moves</span></div>
      <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
        {cards.map((c) => {
          const isMatched = matched.includes(c.pair);
          const isFlipped = flipped.includes(c.key) || isMatched;
          return (
            <button key={c.key} onClick={() => flip(c.key)} disabled={isMatched} className={cn("flex min-h-[86px] items-center justify-center rounded-xl border p-2 text-center text-[10px] font-medium leading-snug transition-all duration-300",
              isFlipped ? "border-violet-400/50 bg-violet-500/15 text-ink" : "border-line/60 bg-white/[0.03] text-transparent hover:border-violet-400/30",
              isMatched && "border-emerald-400/40 bg-emerald-400/10 text-emerald-100")}>
              {isFlipped ? (c.kind === "expr" ? <span className="font-mono text-[9px]">{c.text}</span> : c.text) : "?"}
            </button>
          );
        })}
      </div>
      {done ? (
        <div className="mt-4 text-center">
          <p className="text-sm font-bold text-emerald-300">All matched in {seconds}s and {moves} moves.</p>
          <p className="text-[11px] text-muted">+{xp || "…"} XP saved.</p>
          <button onClick={() => window.location.reload()} className="btn-primary btn-sm mt-2">Back to arena</button>
        </div>
      ) : null}
    </div>
  );
}

function FillBlankGame({ formulas, onDone }: { formulas: Formula[]; onDone: () => void }) {
  const rounds = useMemo(() => {
    return shuffle(formulas).slice(0, 5).map((f) => {
      const tokens = f.expression.match(/[A-Za-z0-9πθ]+/g) || [];
      const target = tokens.sort((a, b) => b.length - a.length)[0] || "a";
      const blanked = f.expression.replace(target, "____");
      const distractors = shuffle(formulas.flatMap((x) => x.expression.match(/[A-Za-z0-9πθ]+/g) || []).filter((t) => t !== target && t.length > 0)).slice(0, 3);
      const options = shuffle([target, ...distractors]);
      return { formula: f, blanked, target, options, answer: options.indexOf(target) };
    });
  }, [formulas]);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [xp, setXp] = useState(0);
  const [saved, startTransition] = useTransition();

  const r = rounds[index];

  function pick(i: number) {
    if (chosen !== null) return;
    setChosen(i);
    if (i === r.answer) setScore((s) => s + 1);
  }

  function next() {
    if (index + 1 >= rounds.length) {
      setDone(true);
      onDone();
      startTransition(async () => {
        const res = await saveQuizResultAction({ kind: "fill-blank", subject: "Formula vault", total: rounds.length, score, duration: 0, details: [] });
        if (res.ok) setXp(res.data?.xp ?? 0);
      });
      return;
    }
    setIndex((i) => i + 1);
    setChosen(null);
  }

  if (done) return <ResultCard score={score} total={rounds.length} xp={xp} coins={score * 2} achievements={[]} onReplay={() => window.location.reload()} onExit={() => window.location.reload()} />;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-center justify-between text-[11px] text-muted"><span>Formula {index + 1}/{rounds.length}</span><span>{r.formula.subject}</span></div>
      <h2 className="mt-4 text-base font-bold">{r.formula.name}</h2>
      <p className="mt-3 rounded-xl border border-line/60 bg-black/20 p-4 font-mono text-lg tracking-wide">{r.blanked}</p>
      <p className="mt-1 text-[10px] text-muted">Complete the formula — choose the missing piece.</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {r.options.map((o, i) => (
          <button key={i} onClick={() => pick(i)} disabled={chosen !== null} className={cn("rounded-xl border px-3 py-3 font-mono text-sm transition-colors",
            chosen === null ? "border-line/60 bg-white/[0.02] hover:border-violet-400/50" : i === r.answer ? "border-emerald-400/60 bg-emerald-400/15" : i === chosen ? "border-rose-400/60 bg-rose-400/15" : "border-line/40 opacity-40")}>{o}</button>
        ))}
      </div>
      {chosen !== null ? (
        <>
          <p className={cn("mt-3 text-xs font-semibold", chosen === r.answer ? "text-emerald-300" : "text-rose-300")}>{chosen === r.answer ? "Correct." : `The missing piece is ${r.target}.`} {r.formula.expression}</p>
          <p className="mt-1 text-[11px] text-muted">{r.formula.meaning}</p>
          <button onClick={next} className="btn-primary mt-4 w-full">{index + 1 >= rounds.length ? "See result" : "Next"}</button>
        </>
      ) : null}
    </div>
  );
}

function ScrambleGame({ formulas, onDone }: { formulas: Formula[]; onDone: () => void }) {
  const rounds = useMemo(() => shuffle(formulas).slice(0, 5).map((f) => ({ answer: f.name, scrambled: scramble(f.name), hint: `${f.subject} · ${f.chapter}` })), [formulas]);
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState("");
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [xp, setXp] = useState(0);
  const [hint, setHint] = useState(false);
  const [saved, startTransition] = useTransition();
  const r = rounds[index];

  function check(e: React.FormEvent) {
    e.preventDefault();
    if (checked) return;
    setChecked(true);
    if (guess.trim().toLowerCase() === r.answer.toLowerCase()) setScore((s) => s + 1);
  }

  function next() {
    if (index + 1 >= rounds.length) {
      setDone(true);
      onDone();
      startTransition(async () => {
        const res = await saveQuizResultAction({ kind: "word-scramble", subject: "Academic terms", total: rounds.length, score, duration: 0, details: [] });
        if (res.ok) setXp(res.data?.xp ?? 0);
      });
      return;
    }
    setIndex((i) => i + 1); setGuess(""); setChecked(false); setHint(false);
  }

  if (done) return <ResultCard score={score} total={rounds.length} xp={xp} coins={score * 2} achievements={[]} onReplay={() => window.location.reload()} onExit={() => window.location.reload()} />;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-center justify-between text-[11px] text-muted"><span>Word {index + 1}/{rounds.length}</span><span>{r.hint}</span></div>
      <p className="mt-5 text-center font-mono text-2xl font-bold tracking-[0.18em] text-violet-200">{r.scrambled}</p>
      <p className="mt-1 text-center text-[10px] text-muted">Unscramble the academic term.</p>
      <form onSubmit={check} className="mt-5 flex gap-2">
        <input value={guess} onChange={(e) => setGuess(e.target.value)} disabled={checked} className="input flex-1" placeholder="Your answer" autoFocus />
        <button type="submit" disabled={checked || !guess.trim()} className="btn-primary">Check</button>
      </form>
      {!checked ? <button onClick={() => setHint(true)} className="mt-2 text-[10px] font-semibold text-violet-300">Reveal a hint</button> : null}
      {hint && !checked ? <p className="mt-1 text-[11px] text-muted">It starts with “{r.answer.slice(0, 3)}…” and has {r.answer.replace(/\s/g, "").length} letters.</p> : null}
      {checked ? (
        <div className="mt-4 rounded-xl border border-line/60 bg-white/[0.03] p-3">
          <p className={cn("text-xs font-bold", guess.trim().toLowerCase() === r.answer.toLowerCase() ? "text-emerald-300" : "text-rose-300")}>{guess.trim().toLowerCase() === r.answer.toLowerCase() ? "Correct!" : `The answer was: ${r.answer}`}</p>
          <button onClick={next} className="btn-primary btn-sm mt-2 w-full">{index + 1 >= rounds.length ? "See result" : "Next word"}</button>
        </div>
      ) : null}
    </div>
  );
}
