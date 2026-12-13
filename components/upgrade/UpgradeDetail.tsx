"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  Activity, AlertCircle, Armchair, ArrowLeft, ArrowRight, BellOff, BookOpen, CalendarRange, Check,
  CloudSun, Coffee, Droplets, HeartPulse, Loader2, Moon, NotebookPen, PartyPopper, Plus, RotateCcw,
  Sigma, Smartphone, Sparkles, Sunrise, Target, Timer, Trash2, Wallet, Wind, X,
} from "lucide-react";
import { addBudgetAction, deleteBudgetAction, logHabitAction, setHabitValueAction, toggleLifeTaskAction } from "@/app/actions/study";
import { cn, ProgressRing } from "@/components/ui/Primitives";
import { fmtDate } from "@/lib/format";

type BudgetRow = { id: string; date: string; kind: string; category: string; amount: number; note: string };

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Smartphone, Moon, Sunrise, Coffee, Droplets, CalendarRange, Sigma, HeartPulse, Timer, Wallet,
  CloudSun, Activity, BookOpen, NotebookPen, Sparkles, Target, Armchair, RotateCcw, BellOff, PartyPopper,
};

const ACCENTS: Record<string, string> = {
  violet: "from-violet-500/25 to-indigo-500/5 text-violet-300",
  indigo: "from-indigo-500/25 to-blue-500/5 text-indigo-300",
  amber: "from-amber-500/25 to-orange-500/5 text-amber-300",
  orange: "from-orange-500/25 to-amber-500/5 text-orange-300",
  cyan: "from-cyan-500/25 to-sky-500/5 text-cyan-300",
  blue: "from-blue-500/25 to-cyan-500/5 text-blue-300",
  rose: "from-rose-500/25 to-pink-500/5 text-rose-300",
  emerald: "from-emerald-500/25 to-teal-500/5 text-emerald-300",
  sky: "from-sky-500/25 to-blue-500/5 text-sky-300",
  lime: "from-lime-500/25 to-emerald-500/5 text-lime-300",
  fuchsia: "from-fuchsia-500/25 to-purple-500/5 text-fuchsia-300",
  teal: "from-teal-500/25 to-cyan-500/5 text-teal-300",
  pink: "from-pink-500/25 to-rose-500/5 text-pink-300",
};

type Problem = {
  key: string;
  title: string;
  subtitle: string;
  why: string;
  dailyChallenge: string;
  tips: string[];
  icon: string;
  accent: string;
};

export function UpgradeDetail({
  problem, today, doneToday, history, budget, habitToday, habitWeek,
}: {
  problem: Problem;
  today: string;
  doneToday: boolean;
  history: { date: string; done: boolean }[];
  budget: BudgetRow[];
  habitToday: Record<string, number>;
  habitWeek: { habit: string; date: string; value: number }[];
}) {
  const Icon = ICONS[problem.icon] || HeartPulse;
  const [done, setDone] = useState(doneToday);
  const [rows, setRows] = useState(budget);
  const [water, setWater] = useState(habitToday.water ?? 0);
  const [mood, setMood] = useState(habitToday.mood ?? 0);
  const [movement, setMovement] = useState(habitToday.movement ?? 0);
  const [reading, setReading] = useState(habitToday.reading ?? 0);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const weekDone = history.filter((h) => h.done).length + (done && !doneToday ? 1 : 0);
  const consistency = Math.min(100, Math.round((weekDone / 7) * 100));

  const money = useMemo(() => {
    const income = rows.filter((r) => r.kind === "income").reduce((s, r) => s + r.amount, 0);
    const expense = rows.filter((r) => r.kind === "expense").reduce((s, r) => s + r.amount, 0);
    const saving = rows.filter((r) => r.kind === "saving").reduce((s, r) => s + r.amount, 0);
    return { income, expense, saving, left: income - expense - saving };
  }, [rows]);

  function say(text: string) {
    setFlash(text);
    setTimeout(() => setFlash(null), 3200);
  }

  function toggleChallenge() {
    const next = !done;
    setDone(next);
    startTransition(async () => {
      const res = await toggleLifeTaskAction(problem.key);
      if (!res.ok) { setDone(!next); setError(res.error || "Could not save that."); return; }
      setDone(Boolean(res.data?.done));
      if (res.data?.done) say("Today's action logged · +10 XP");
      else say("Unmarked. Tomorrow is a fresh page.");
    });
  }

  function addWater() {
    const next = water + 1;
    setWater(next);
    startTransition(async () => {
      const res = await logHabitAction("water", 1);
      if (!res.ok) { setWater(water); setError(res.error || "Could not log water."); }
      else { setWater(res.data?.total ?? next); say("Glass logged."); }
    });
  }

  function resetWater() {
    setWater(0);
    startTransition(async () => {
      const res = await setHabitValueAction("water", 0);
      if (!res.ok) setWater(water);
    });
  }

  function setMoodValue(value: number) {
    setMood(value);
    startTransition(async () => {
      const res = await setHabitValueAction("mood", value);
      if (!res.ok) { setError(res.error || "Could not save mood."); return; }
      say("Mood noted. Naming it already helps.");
    });
  }

  function addMovement() {
    setMovement((m) => m + 5);
    startTransition(async () => {
      const res = await logHabitAction("movement", 5);
      if (!res.ok) { setMovement(movement); setError(res.error || "Could not log movement."); return; }
      setMovement(res.data?.total ?? movement + 5);
      say("5 minutes of movement logged.");
    });
  }

  function addReading() {
    setReading((r) => r + 10);
    startTransition(async () => {
      const res = await logHabitAction("reading", 10);
      if (!res.ok) { setReading(reading); setError(res.error || "Could not log reading."); return; }
      setReading(res.data?.total ?? reading + 10);
      say("10 pages logged.");
    });
  }

  function removeBudget(id: string) {
    setRows((prev) => prev.filter((r) => r.id !== id));
    startTransition(async () => {
      const res = await deleteBudgetAction(id);
      if (!res.ok) { setError(res.error || "Could not delete entry."); setRows(budget); }
    });
  }

  async function addBudget(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const res = await addBudgetAction({
      amount: Number(fd.get("amount") || 0),
      kind: String(fd.get("kind") || "expense") as "expense" | "income" | "saving",
      category: String(fd.get("category") || "other"),
      note: String(fd.get("note") || ""),
      date: String(fd.get("date") || today),
    });
    if (!res.ok) { setError(res.error || "Could not save that entry."); return; }
    setRows((prev) => [{
      id: `local-${Date.now()}`,
      date: String(fd.get("date") || today),
      kind: String(fd.get("kind") || "expense"),
      category: String(fd.get("category") || "other"),
      amount: Number(fd.get("amount") || 0),
      note: String(fd.get("note") || ""),
    }, ...prev]);
    form.reset();
    say("Money entry logged.");
  }

  return (
    <div className="space-y-5">
      <Link href="/upgrade" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> All life upgrades
      </Link>

      <header className="card relative overflow-hidden p-5 sm:p-6">
        <div className={cn("pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-gradient-to-br opacity-50 blur-3xl", ACCENTS[problem.accent] || ACCENTS.violet)} />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start">
          <span className={cn("grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br", ACCENTS[problem.accent] || ACCENTS.violet)}><Icon className="h-7 w-7" /></span>
          <div className="min-w-0 flex-1">
            <span className="chip !px-2 !py-0.5 !text-[9px]">Life upgrade</span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{problem.title}</h1>
            <p className="mt-1 text-sm text-muted">{problem.subtitle}</p>
            <p className="mt-3 rounded-xl border border-line/50 bg-white/[0.02] p-3 text-[11px] leading-relaxed text-muted">{problem.why}</p>
          </div>
          <ProgressRing value={consistency} size={96} stroke={8}>
            <span className="text-xl font-extrabold">{weekDone}<span className="text-[10px] text-muted">/7</span></span>
            <span className="text-[8px] uppercase tracking-wider text-muted">this week</span>
          </ProgressRing>
        </div>
      </header>

      {error ? <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-200"><AlertCircle className="h-4 w-4" /> {error}<button onClick={() => setError(null)} className="ml-auto" aria-label="Dismiss"><X className="h-3.5 w-3.5" /></button></div> : null}
      {flash ? <p className="animate-pop rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-3 py-2 text-xs font-medium text-emerald-200">{flash}</p> : null}

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-4">
          <section className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="label-text">Today's tiny action</p>
                <h2 className="mt-1 text-base font-bold">{problem.dailyChallenge}</h2>
              </div>
              <button
                onClick={toggleChallenge}
                disabled={pending}
                className={cn("shrink-0 rounded-xl border px-3 py-2 text-xs font-bold transition-colors", done ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-200" : "border-line/60 bg-white/5 text-ink hover:border-violet-400/50")}
              >
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : done ? <><Check className="mr-1 inline h-4 w-4" /> Done</> : "Mark done"}
              </button>
            </div>
            <div className="mt-4 grid grid-cols-7 gap-1.5">
              {history.map((h) => (
                <div key={h.date} className={cn("rounded-lg border py-2 text-center", h.done || (h.date === today && done) ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200" : "border-line/50 bg-white/[0.02] text-muted")}>
                  <p className="text-[8px] uppercase tracking-wider">{fmtDate(h.date, { weekday: "short" }).slice(0, 2)}</p>
                  <p className="text-[10px] font-bold">{fmtDate(h.date, { day: "numeric" })}</p>
                  <span className="mt-0.5 block text-[9px]">{h.done || (h.date === today && done) ? "●" : "○"}</span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[10px] text-muted">No streak penalty. Consistency is the goal, not perfection.</p>
          </section>

          <section className="card p-5">
            <h2 className="text-sm font-bold">What actually helps</h2>
            <div className="mt-3 space-y-2">
              {problem.tips.map((tip, i) => (
                <div key={i} className="flex items-start gap-2.5 rounded-xl border border-line/50 bg-white/[0.02] p-3">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-lg bg-violet-500/15 text-[10px] font-bold text-violet-300">{i + 1}</span>
                  <p className="text-[11px] leading-relaxed text-muted">{tip}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="card p-5">
            <h2 className="text-sm font-bold">If it slips</h2>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              Missing a day is data, not failure. Pick the smallest version of the action and do it once. If the same thing slips for two weeks,
              shrink the habit until it feels almost too easy, or ask someone to do it with you.
            </p>
          </section>
        </div>

        <div className="space-y-4">
          {problem.key === "pocket-money" ? (
            <BudgetPanel rows={rows} money={money} today={today} pending={pending} onAdd={addBudget} onDelete={removeBudget} />
          ) : null}
          {problem.key === "less-water" ? (
            <TrackerPanel title="Water tracker" icon={<Droplets className="h-4 w-4" />} value={`${water} glasses`} hint="Aim for sips through the day, not one huge bottle at night." onReset={resetWater}>
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: 8 }).map((_, i) => (
                  <span key={i} className={cn("grid h-8 w-8 place-items-center rounded-lg border", i < water ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200" : "border-line/60 bg-white/[0.02] text-muted")}><Droplets className="h-4 w-4" /></span>
                ))}
              </div>
              <button onClick={addWater} disabled={pending} className="btn-primary btn-sm mt-3 w-full"><Plus className="h-3.5 w-3.5" /> Log a glass</button>
            </TrackerPanel>
          ) : null}
          {problem.key === "mood-swings" ? (
            <TrackerPanel title="Mood check-in" icon={<CloudSun className="h-4 w-4" />} value={mood ? `${mood}/5` : "Not logged"} hint="No wrong answer. Just notice the weather inside.">
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} onClick={() => setMoodValue(n)} disabled={pending} className={cn("rounded-lg border py-2 text-center", mood === n ? "border-violet-400/60 bg-violet-500/20" : "border-line/60 bg-white/[0.02] hover:border-violet-400/40")}>
                    <span className="block text-base">{["😞", "🙁", "😐", "🙂", "😄"][n - 1]}</span>
                    <span className="text-[9px] text-muted">{n}</span>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[10px] text-muted">Write one sentence in Notes if you want the trigger too: “I feel ___ because ___.”</p>
            </TrackerPanel>
          ) : null}
          {problem.key === "no-exercise" ? (
            <TrackerPanel title="Movement minutes" icon={<Activity className="h-4 w-4" />} value={`${movement} min today`} hint="Stairs, a walk, 10 squats — it all counts.">
              <button onClick={addMovement} disabled={pending} className="btn-primary btn-sm w-full"><Plus className="h-3.5 w-3.5" /> Log 5 minutes</button>
            </TrackerPanel>
          ) : null}
          {problem.key === "no-reading" ? (
            <TrackerPanel title="Pages read" icon={<BookOpen className="h-4 w-4" />} value={`${reading} pages today`} hint="Anything you enjoy counts. Reading stamina is built in small reps.">
              <button onClick={addReading} disabled={pending} className="btn-primary btn-sm w-full"><Plus className="h-3.5 w-3.5" /> Log 10 pages</button>
            </TrackerPanel>
          ) : null}
          {problem.key === "exam-stress" ? <BreathingExercise /> : null}

          <RelatedLinks problemKey={problem.key} />

          <section className="card p-4">
            <p className="label-text">7-day log</p>
            <div className="mt-2 space-y-1.5">
              {habitWeek.length === 0 ? <p className="text-[11px] text-muted">No tracker entries this week.</p> : habitWeek.slice(-10).map((h, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg border border-line/40 px-2.5 py-1">
                  <span className="text-[10px] capitalize text-muted">{h.habit} · {fmtDate(h.date, { day: "numeric", month: "short" })}</span>
                  <span className="text-[10px] font-semibold">{h.value}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function TrackerPanel({ title, icon, value, hint, children, onReset }: { title: string; icon: React.ReactNode; value: string; hint: string; children: React.ReactNode; onReset?: () => void }) {
  return (
    <section className="card p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-violet-500/15 text-violet-300">{icon}</span><h2 className="text-sm font-bold">{title}</h2></div>
        <p className="text-xs font-bold text-violet-200">{value}</p>
      </div>
      <p className="mt-1 text-[10px] text-muted">{hint}</p>
      <div className="mt-3">{children}</div>
      {onReset ? <button onClick={onReset} className="mt-2 text-[10px] text-muted hover:text-rose-300">Reset today</button> : null}
    </section>
  );
}

function BudgetPanel({ rows, money, today, pending, onAdd, onDelete }: {
  rows: BudgetRow[];
  money: { income: number; expense: number; saving: number; left: number };
  today: string;
  pending: boolean;
  onAdd: (e: React.FormEvent<HTMLFormElement>) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <section className="card p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-500/15 text-emerald-300"><Wallet className="h-4 w-4" /></span><h2 className="text-sm font-bold">Pocket money</h2></div>
        <span className={cn("text-xs font-bold", money.left < 0 ? "text-rose-300" : "text-emerald-300")}>{money.left < 0 ? "−" : ""}₹{Math.abs(money.left).toFixed(0)} left</span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl border border-line/50 bg-white/[0.03] p-2"><p className="text-[9px] text-muted">In</p><p className="text-xs font-bold text-emerald-300">₹{money.income.toFixed(0)}</p></div>
        <div className="rounded-xl border border-line/50 bg-white/[0.03] p-2"><p className="text-[9px] text-muted">Out</p><p className="text-xs font-bold text-rose-300">₹{money.expense.toFixed(0)}</p></div>
        <div className="rounded-xl border border-line/50 bg-white/[0.03] p-2"><p className="text-[9px] text-muted">Saved</p><p className="text-xs font-bold text-cyan-300">₹{money.saving.toFixed(0)}</p></div>
      </div>

      <form onSubmit={onAdd} className="mt-3 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <input name="amount" type="number" min={0.01} step="0.01" required placeholder="Amount" className="input" aria-label="Amount" />
          <select name="kind" className="input" aria-label="Kind"><option value="expense">Expense</option><option value="income">Income</option><option value="saving">Saving</option></select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input name="category" placeholder="Category (food, travel…)" className="input" aria-label="Category" />
          <input name="date" type="date" defaultValue={today} className="input" aria-label="Date" />
        </div>
        <input name="note" placeholder="Note (optional)" className="input" aria-label="Note" />
        <button type="submit" disabled={pending} className="btn-primary btn-sm w-full">{pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Add entry</button>
      </form>

      <div className="mt-3 max-h-56 space-y-1.5 overflow-y-auto pr-1">
        {rows.length === 0 ? <p className="rounded-lg border border-dashed border-line/60 px-3 py-4 text-center text-[10px] text-muted">Log the tiny spends too. Awareness comes before budgeting.</p> : rows.map((r) => (
          <div key={r.id} className="flex items-center justify-between gap-2 rounded-lg border border-line/40 px-2.5 py-1.5">
            <div className="min-w-0">
              <p className="truncate text-[11px] capitalize">{r.category}{r.note ? ` · ${r.note}` : ""}</p>
              <p className="text-[9px] text-muted">{fmtDate(r.date, { day: "numeric", month: "short" })} · {r.kind}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <span className={cn("text-[11px] font-bold", r.kind === "income" ? "text-emerald-300" : r.kind === "saving" ? "text-cyan-300" : "text-rose-300")}>{r.kind === "income" ? "+" : "−"}₹{r.amount.toFixed(0)}</span>
              <button onClick={() => onDelete(r.id)} className="text-muted hover:text-rose-300" aria-label="Delete entry"><Trash2 className="h-3 w-3" /></button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const BREATH_PHASES = [
  { label: "Breathe in", seconds: 4, scale: "scale-100" },
  { label: "Hold", seconds: 4, scale: "scale-100" },
  { label: "Breathe out", seconds: 6, scale: "scale-75" },
];

function BreathingExercise() {
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState(0);
  const [left, setLeft] = useState(BREATH_PHASES[0].seconds);
  const [cycles, setCycles] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (!running || left > 0) return;
    const next = (phase + 1) % BREATH_PHASES.length;
    if (next === 0) setCycles((c) => c + 1);
    setPhase(next);
    setLeft(BREATH_PHASES[next].seconds);
  }, [left, running, phase]);

  function toggle() {
    if (!running) { setPhase(0); setLeft(BREATH_PHASES[0].seconds); }
    setRunning((r) => !r);
  }

  const p = BREATH_PHASES[phase];
  return (
    <section className="card p-5">
      <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-sky-500/15 text-sky-300"><Wind className="h-4 w-4" /></span><h2 className="text-sm font-bold">4-4-6 breathing</h2></div>
      <p className="mt-1 text-[10px] text-muted">Calm the body before the page. A longer exhale signals safety.</p>
      <div className="mt-3 flex flex-col items-center">
        <div className={cn("grid h-28 w-28 place-items-center rounded-full bg-gradient-to-br from-sky-500/25 to-violet-500/20 text-center transition-transform duration-700", p.scale)}>
          <div>
            <p className="text-xs font-bold text-sky-200">{running ? p.label : "Ready"}</p>
            <p className="text-xl font-extrabold">{running ? left : "—"}</p>
          </div>
        </div>
        <p className="mt-2 text-[10px] text-muted">{cycles} cycle{cycles === 1 ? "" : "s"} completed</p>
        <button onClick={toggle} className={cn("btn-sm mt-2", running ? "btn-ghost" : "btn-primary")}>{running ? "Pause" : cycles ? "Continue" : "Start 3 cycles"}</button>
      </div>
    </section>
  );
}

function RelatedLinks({ problemKey }: { problemKey: string }) {
  const links: { href: string; label: string; icon: React.ComponentType<{ className?: string }>; text: string }[] = [];
  if (["no-study-plan", "missed-revisions", "wasted-weekends", "goal-tracking"].includes(problemKey)) links.push({ href: "/planner", label: "Open planner", icon: CalendarRange, text: "Turn intention into blocks." });
  if (["forgetting-formulas", "missed-revisions"].includes(problemKey)) links.push({ href: "/formulas", label: "Review formulas", icon: Sigma, text: "Clear today's spaced-repetition queue." });
  if (["procrastination", "phone-addiction", "notifications"].includes(problemKey)) links.push({ href: "/focus", label: "Focus Guardian", icon: Timer, text: "Protect the next 25 minutes." });
  if (["messy-notes"].includes(problemKey)) links.push({ href: "/notes", label: "Notes organiser", icon: NotebookPen, text: "One home for every subject." });
  if (["exam-stress", "low-confidence"].includes(problemKey)) links.push({ href: "/games", label: "Low-stakes practice", icon: Sparkles, text: "Build evidence with a quick quiz." });
  if (["late-sleeping", "waking-late"].includes(problemKey)) links.push({ href: "/planner", label: "Set your day", icon: Sunrise, text: "Make tomorrow's first hour easier." });
  if (!links.length) links.push({ href: "/dashboard", label: "Back to dashboard", icon: ArrowRight, text: "See today's plan and progress." });
  return (
    <section className="card p-4">
      <p className="label-text">Keep the loop going</p>
      <div className="mt-2 space-y-1.5">
        {links.map((l) => {
          const Icon = l.icon;
          return (
            <Link key={l.href} href={l.href} className="flex items-center gap-2.5 rounded-xl border border-line/50 bg-white/[0.02] p-2.5 transition-colors hover:border-violet-400/40">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-500/15 text-violet-300"><Icon className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1"><span className="block text-[11px] font-semibold">{l.label}</span><span className="block text-[9px] text-muted">{l.text}</span></span>
              <ArrowRight className="h-3.5 w-3.5 text-muted" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
