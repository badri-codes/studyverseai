"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  AlertCircle, Check, Coffee, Flame, Loader2, Maximize2, Minimize2, Pause, Play, RotateCcw, ShieldCheck,
  Smartphone, Sparkles, Target, Timer, Trophy, Zap,
} from "lucide-react";
import { saveFocusSessionAction } from "@/app/actions/study";
import { cn, ProgressRing } from "@/components/ui/Primitives";
import { fmtMinutes } from "@/lib/format";

const MODES = [
  { key: "pomodoro", label: "Pomodoro", minutes: 25, break: 5 },
  { key: "deep", label: "Deep work", minutes: 50, break: 10 },
  { key: "quick", label: "Quick start", minutes: 10, break: 3 },
  { key: "custom", label: "Custom", minutes: 30, break: 5 },
];

export function FocusTimer({
  task: initialTask, subject: initialSubject, presetMinutes, target, todayMinutes, streak, tasks, todaySessionCount, distractionBudget,
}: {
  task: string;
  subject: string;
  presetMinutes: number;
  target: number;
  todayMinutes: number;
  streak: number;
  tasks: { id: string; title: string; subject: string }[];
  todaySessionCount: number;
  distractionBudget: number;
}) {
  const [mode, setMode] = useState(presetMinutes === 50 ? "deep" : presetMinutes === 10 ? "quick" : presetMinutes === 25 ? "pomodoro" : "custom");
  const [minutes, setMinutes] = useState(Math.min(120, Math.max(1, presetMinutes || 25)));
  const [secondsLeft, setSecondsLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(false);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [task, setTask] = useState(initialTask);
  const [subject, setSubject] = useState(initialSubject);
  const [distractions, setDistractions] = useState(0);
  const [zen, setZen] = useState(false);
  const [saving, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ minutes: number; xp: number; level: number; streak: number; achievements: string[] } | null>(null);
  const [todayCount, setTodayCount] = useState(todaySessionCount);
  const [todayMins, setTodayMins] = useState(todayMinutes);
  const completedRef = useRef(false);

  const totalSeconds = minutes * 60;
  const elapsed = Math.max(0, totalSeconds - secondsLeft);
  const pct = Math.min(100, Math.round((elapsed / Math.max(1, totalSeconds)) * 100));
  const timeLabel = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`;

  useEffect(() => {
    if (!running || !endsAt) return;
    const tick = () => {
      const left = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left <= 0 && !completedRef.current) {
        completedRef.current = true;
        setRunning(false);
        setEndsAt(null);
        beep();
        settle(minutes, true);
      }
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, endsAt]);

  function beep() {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch { /* audio optional */ }
  }

  function chooseMode(key: string) {
    const m = MODES.find((x) => x.key === key)!;
    setMode(key);
    if (key !== "custom") setMinutes(m.minutes);
    setSecondsLeft((key === "custom" ? minutes : m.minutes) * 60);
    setRunning(false);
    setEndsAt(null);
    completedRef.current = false;
  }

  function changeMinutes(n: number) {
    const v = Math.max(1, Math.min(120, n || 1));
    setMinutes(v);
    if (!running) setSecondsLeft(v * 60);
    completedRef.current = false;
  }

  function start() {
    if (secondsLeft <= 0) setSecondsLeft(minutes * 60);
    setStartedAt(new Date().toISOString());
    setEndsAt(Date.now() + secondsLeft * 1000);
    setRunning(true);
    completedRef.current = false;
  }

  function pause() {
    setRunning(false);
    if (endsAt) setSecondsLeft(Math.max(0, Math.round((endsAt - Date.now()) / 1000)));
    setEndsAt(null);
  }

  function reset() {
    setRunning(false);
    setEndsAt(null);
    setSecondsLeft(minutes * 60);
    setStartedAt(null);
    setDistractions(0);
    completedRef.current = false;
  }

  function settle(mins: number, complete: boolean) {
    const started = startedAt || new Date(Date.now() - mins * 60000).toISOString();
    startTransition(async () => {
      const res = await saveFocusSessionAction({ minutes: Math.max(1, Math.round(mins)), task, subject, distractions, startedAt: started });
      if (!res.ok) { setError(res.error || "Could not save that session."); return; }
      setResult({
        minutes: Math.round(mins),
        xp: res.data?.xp ?? 0,
        level: res.data?.level ?? 1,
        streak: res.data?.streak ?? streak,
        achievements: (res.newAchievements ?? []).map((a) => a.name),
      });
      setTodayCount((c) => c + 1);
      setTodayMins((m) => m + Math.round(mins));
      setRunning(false);
      setZen(false);
      setSecondsLeft(minutes * 60);
      setStartedAt(null);
      completedRef.current = false;
      setDistractions(0);
    });
  }

  function finishEarly() {
    if (elapsed < 60) { reset(); return; }
    settle(elapsed / 60, false);
  }

  const ring = (
    <div className="relative">
      <ProgressRing value={pct} size={252} stroke={14}>
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">{running ? "In flow" : "Ready"}</span>
        <span className="font-mono text-5xl font-extrabold tabular-nums tracking-tight">{timeLabel}</span>
        <span className="mt-1 max-w-[170px] truncate text-[11px] text-muted">{task || subject || "One task. One tab."}</span>
      </ProgressRing>
      <span className="absolute -right-1 top-3 rounded-full border border-violet-400/30 bg-violet-500/15 px-2 py-0.5 text-[9px] font-bold text-violet-200">{pct}%</span>
    </div>
  );

  return (
    <>
      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <section className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1 rounded-xl border border-line/50 bg-white/[0.03] p-1">
              {MODES.map((m) => (
                <button key={m.key} onClick={() => chooseMode(m.key)} className={cn("rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors", mode === m.key ? "bg-violet-500/25 text-violet-100" : "text-muted hover:text-ink")}>{m.label}</button>
              ))}
            </div>
            <button onClick={() => setZen(true)} className="text-[11px] font-semibold text-muted hover:text-ink"><Maximize2 className="mr-1 inline h-3 w-3" /> Zen mode</button>
          </div>

          <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-center">
            {ring}
            <div className="w-full max-w-xs flex-1 space-y-3">
              <div>
                <label htmlFor="focus-task" className="label">What are you focusing on?</label>
                <input id="focus-task" value={task} onChange={(e) => setTask(e.target.value)} className="input" placeholder="e.g. Integration practice — Q1–10" />
              </div>
              {tasks.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {tasks.slice(0, 3).map((t) => (
                    <button key={t.id} onClick={() => { setTask(t.title); setSubject(t.subject); }} className="max-w-full truncate rounded-full border border-line/60 px-2 py-0.5 text-[9px] text-muted hover:border-violet-400/40 hover:text-ink">{t.title}</button>
                  ))}
                </div>
              ) : null}
              <div>
                <label htmlFor="focus-subject" className="label">Subject</label>
                <input id="focus-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="input" placeholder="Optional" />
              </div>
              {mode === "custom" || mode === "quick" ? (
                <div>
                  <label htmlFor="focus-minutes" className="label">Minutes</label>
                  <input id="focus-minutes" type="number" min={1} max={120} value={minutes} onChange={(e) => changeMinutes(Number(e.target.value))} className="input" />
                </div>
              ) : null}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-center gap-2">
            {!running ? (
              <button onClick={start} disabled={saving} className="btn-primary !px-7 !py-3 text-base"><Play className="h-4 w-4" /> {elapsed > 0 ? "Resume" : "Start focus"}</button>
            ) : (
              <button onClick={pause} className="btn-ghost !px-7 !py-3 text-base"><Pause className="h-4 w-4" /> Pause</button>
            )}
            <button onClick={reset} disabled={saving} className="btn-ghost !p-3" aria-label="Reset timer"><RotateCcw className="h-4 w-4" /></button>
            {(running || elapsed > 0) ? <button onClick={finishEarly} disabled={saving} className="btn-ghost !px-3 !py-2 text-xs">{saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} End & log</button> : null}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-[11px] text-muted">
            <button onClick={() => setDistractions((d) => d + 1)} className="flex items-center gap-1.5 rounded-full border border-line/60 px-3 py-1.5 hover:border-amber-400/40 hover:text-amber-200">
              <Smartphone className="h-3.5 w-3.5" /> Log a distraction · {distractions}
            </button>
            <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> {Math.max(0, distractionBudget - distractions)} urge-free minutes left in budget</span>
          </div>
          {error ? <p className="mt-3 flex items-center gap-1.5 text-center text-xs text-rose-300"><AlertCircle className="h-3.5 w-3.5" /> {error}</p> : null}
        </section>

        <div className="space-y-3">
          <section className="card p-4">
            <div className="flex items-center justify-between">
              <div><p className="label-text">Today's focus</p><p className="mt-1 text-xl font-extrabold">{fmtMinutes(todayMins)} <span className="text-xs font-medium text-muted">/ {fmtMinutes(target)}</span></p></div>
              <div className="text-right"><p className="label-text">Sessions</p><p className="mt-1 text-xl font-extrabold">{todayCount}</p></div>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-cyan-300" style={{ width: `${Math.min(100, (todayMins / Math.max(1, target)) * 100)}%` }} /></div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-line/50 bg-white/[0.03] p-2.5"><p className="flex items-center gap-1 text-[10px] text-muted"><Flame className="h-3 w-3 text-amber-400" /> Streak</p><p className="mt-0.5 text-sm font-bold">{streak} days</p></div>
              <div className="rounded-xl border border-line/50 bg-white/[0.03] p-2.5"><p className="flex items-center gap-1 text-[10px] text-muted"><Zap className="h-3 w-3 text-violet-300" /> Earn rate</p><p className="mt-0.5 text-sm font-bold">22 XP / 10m</p></div>
            </div>
          </section>

          <section className="card p-4">
            <h2 className="text-sm font-bold">Today's focus challenges</h2>
            <div className="mt-2.5 space-y-2">
              {[
                { label: "Complete one full session", done: todayCount >= 1, icon: Timer },
                { label: "Reach your daily focus target", done: todayMins >= target, icon: Target },
                { label: "Finish a session with 0 distractions", done: false, icon: ShieldCheck },
                { label: "Stack two sessions today", done: todayCount >= 2, icon: Sparkles },
              ].map((c) => {
                const Icon = c.icon;
                return (
                  <div key={c.label} className={cn("flex items-center gap-2 rounded-xl border px-3 py-2 text-[11px]", c.done ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200" : "border-line/50 bg-white/[0.02] text-muted")}>
                    <Icon className="h-3.5 w-3.5 shrink-0" /> <span className="flex-1">{c.label}</span> {c.done ? <Check className="h-3.5 w-3.5" /> : null}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/10 to-transparent p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-violet-200"><Coffee className="h-4 w-4" /> A note on breaks</p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted">When the timer ends, stand up, look 20 feet away for 20 seconds, drink water. Breaks are part of the method, not a reward you have to earn.</p>
          </section>
        </div>
      </div>

      {zen && running ? (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#060412]/97 px-6 backdrop-blur-xl">
          <div className="mb-6 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/40"><ShieldCheck className="h-4 w-4 text-violet-300" /> Zen mode · stay here</div>
          {ring}
          <p className="mt-6 max-w-sm text-center text-sm text-white/60">{task || subject || "One task. One tab."}</p>
          <div className="mt-6 flex gap-2">
            <button onClick={pause} className="btn-primary !px-6 !py-2.5"><Pause className="h-4 w-4" /> Pause</button>
            <button onClick={() => { pause(); setZen(false); }} className="btn-ghost !border-white/15 !text-white"><Minimize2 className="h-4 w-4" /> Exit zen</button>
          </div>
          <button onClick={() => setDistractions((d) => d + 1)} className="mt-4 text-[11px] text-white/40 hover:text-amber-200">I picked up my phone · {distractions}</button>
        </div>
      ) : null}

      {result ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm animate-pop rounded-3xl border border-violet-400/30 bg-surface p-6 text-center shadow-2xl">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-blue-500 text-white shadow-glow"><Trophy className="h-7 w-7" /></div>
            <h2 className="mt-3 text-xl font-extrabold">Session complete.</h2>
            <p className="mt-1 text-sm text-muted">{result.minutes} focused minutes banked. That's real evidence of showing up.</p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-line/50 bg-white/[0.03] p-2"><p className="text-[9px] text-muted">XP</p><p className="text-sm font-bold text-violet-300">+{result.xp}</p></div>
              <div className="rounded-xl border border-line/50 bg-white/[0.03] p-2"><p className="text-[9px] text-muted">Level</p><p className="text-sm font-bold">{result.level}</p></div>
              <div className="rounded-xl border border-line/50 bg-white/[0.03] p-2"><p className="text-[9px] text-muted">Streak</p><p className="text-sm font-bold text-amber-300">{result.streak}d</p></div>
            </div>
            {result.achievements.length ? <p className="mt-3 animate-pulse text-xs font-semibold text-amber-200">🏆 {result.achievements.join(", ")} unlocked!</p> : null}
            <div className="mt-5 flex gap-2">
              <button onClick={() => { setResult(null); window.location.reload(); }} className="btn-primary flex-1">Back to focus</button>
              <button onClick={() => { setResult(null); chooseMode("pomodoro"); setMinutes(5); setSecondsLeft(300); }} className="btn-ghost flex-1"><Coffee className="h-4 w-4" /> 5m break</button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
