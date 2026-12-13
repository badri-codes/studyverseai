"use client";

import { useMemo, useState, useTransition } from "react";
import {
  AlertCircle, BookOpen, CalendarRange, Check, ChevronLeft, ChevronRight, Clock3, Coffee, Dumbbell, Loader2, Moon,
  Plus, RotateCcw, Sparkles, Target, Trash2, Utensils, Wand2, X, Zap,
} from "lucide-react";
import {
  addGoalAction, addTaskAction, deleteGoalAction, deleteTaskAction, generatePlanAction, getPlannerTasksAction, rescueDayAction,
  toggleTaskAction, updateGoalProgressAction,
} from "@/app/actions/study";
import type { Exam, Goal, Task } from "@/lib/types";
import { cn, ProgressRing } from "@/components/ui/Primitives";
import { Modal } from "@/components/ui/Modal";
import { daysUntil, fmtDate, fmtTime, relDay, toDateInput } from "@/lib/format";

const KIND_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  study: BookOpen, revision: RotateCcw, meal: Utensils, exercise: Dumbbell, "exam-prep": Target, "wind-down": Moon, break: Coffee,
};

export function PlannerView({
  today, tasks: initialTasks, exams, goals: initialGoals, subjects, weak, studyHours, wake, sleep, schoolStart, schoolEnd,
}: {
  today: string;
  tasks: Task[];
  exams: Exam[];
  goals: Goal[];
  subjects: string[];
  weak: string[];
  studyHours: number;
  wake: string;
  sleep: string;
  schoolStart: string;
  schoolEnd: string;
}) {
  const [tasks, setTasks] = useState(initialTasks);
  const [selected, setSelected] = useState(today);
  const [addOpen, setAddOpen] = useState(false);
  const [goalOpen, setGoalOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rescue, setRescue] = useState<string | null>(null);
  const [weekStart, setWeekStart] = useState(0);

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today + "T12:00:00");
    d.setDate(d.getDate() + i + weekStart);
    return toDateInput(d);
  }), [today, weekStart]);

  const dayTasks = tasks.filter((t) => t.date === selected).sort((a, b) => a.start_min - b.start_min);
  const done = dayTasks.filter((t) => t.done).length;

  function flash(text: string) { setMsg(text); setTimeout(() => setMsg(null), 3200); }

  function toggle(task: Task) {
    const next = task.done ? 0 : 1;
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: next } : t)));
    startTransition(async () => {
      const res = await toggleTaskAction(task.id);
      if (!res.ok) { setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: task.done } : t))); setError(res.error || "Could not update."); return; }
      if (res.newAchievements?.length) flash(`Achievement: ${res.newAchievements[0].name}`);
      else flash(next ? "+15 XP · block complete" : "Moved back to today's list");
    });
  }

  function remove(task: Task) {
    setTasks((prev) => prev.filter((t) => t.id !== task.id));
    startTransition(async () => {
      const res = await deleteTaskAction(task.id);
      if (!res.ok) { setError(res.error || "Could not delete."); setTasks((prev) => [...prev, task]); }
    });
  }

  function generate(daysCount = 7) {
    startTransition(async () => {
      const res = await generatePlanAction(daysCount);
      if (!res.ok) { setError(res.error || "Could not generate a plan."); return; }
      flash(res.message || "Plan generated.");
      setSelected(today);
      setTasks(await getPlannerTasksAction());
    });
  }

  function rescueDay() {
    startTransition(async () => {
      const res = await rescueDayAction();
      if (!res.ok) { setError(res.error || "Could not build a rescue plan."); return; }
      setRescue(res.data?.summary || "Plan rebuilt.");
      flash("Rescue plan ready — smaller, not heavier.");
      setSelected(today);
      setTasks(await getPlannerTasksAction());
    });
  }

  async function submitTask(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await addTaskAction({
      title: String(fd.get("title") || ""),
      subject: String(fd.get("subject") || ""),
      chapter: "",
      date: String(fd.get("date") || today),
      time: String(fd.get("time") || "09:00"),
      duration: Number(fd.get("duration") || 45),
    });
    if (!res.ok) { setError(res.error || "Could not add task."); return; }
    setAddOpen(false);
    setSelected(String(fd.get("date") || today));
    setTasks(await getPlannerTasksAction());
    flash("Study block added.");
  }

  async function submitGoal(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await addGoalAction({
      title: String(fd.get("title") || ""),
      metric: String(fd.get("metric") || "sessions") as "sessions" | "minutes" | "quizzes" | "pages" | "custom",
      target: Number(fd.get("target") || 10),
      due: String(fd.get("due") || ""),
    });
    if (!res.ok) { setError(res.error || "Could not add goal."); return; }
    setGoalOpen(false);
    window.location.reload();
  }

  function bumpGoal(goal: Goal, delta: number) {
    setGoalOpen(false);
    startTransition(async () => {
      const res = await updateGoalProgressAction(goal.id, delta);
      if (!res.ok) setError(res.error || "Could not update goal.");
      else { flash(delta > 0 ? "Goal progress logged." : "Goal adjusted."); window.location.reload(); }
    });
  }

  // Subject allocation across planned future blocks
  const allocation = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of tasks) if ((t.kind === "study" || t.kind === "revision" || t.kind === "exam-prep") && t.date >= today) {
      map.set(t.subject || "General", (map.get(t.subject || "General") || 0) + t.duration);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [tasks, today]);
  const maxAlloc = Math.max(1, ...allocation.map((a) => a[1]));

  const upcomingExam = exams[0];
  const examDays = upcomingExam ? daysUntil(upcomingExam.date) : null;

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="chip"><CalendarRange className="h-3 w-3" /> Smart planner</span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">A week that fits your real life.</h1>
          <p className="mt-1 text-sm text-muted">School {schoolStart}–{schoolEnd} · sleep {sleep}–{wake} · {studyHours}h study target. Rebuild it whenever life happens.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={rescueDay} disabled={pending} className="btn-ghost !border-amber-400/30 !text-amber-200"><Sparkles className="h-4 w-4" /> Rescue my day</button>
          <button onClick={() => generate(7)} disabled={pending} className="btn-primary">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />} Generate week</button>
        </div>
      </header>

      {error ? <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-200"><AlertCircle className="h-4 w-4" /> {error} <button onClick={() => setError(null)} className="ml-auto"><X className="h-3.5 w-3.5" /></button></div> : null}
      {msg ? <p className="animate-pop rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-3 py-2 text-xs font-medium text-emerald-200">{msg}</p> : null}
      {rescue ? <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 p-3 text-xs text-amber-100"><strong>Rescue plan:</strong> {rescue}</div> : null}

      <div className="grid gap-4 xl:grid-cols-[1.7fr_1fr]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-line/50 p-4">
            <div className="flex items-center gap-1">
              <button onClick={() => setWeekStart(weekStart - 7)} className="rounded-lg p-1.5 text-muted hover:bg-white/10 hover:text-ink" aria-label="Previous week"><ChevronLeft className="h-4 w-4" /></button>
              <p className="px-1 text-sm font-semibold">{fmtDate(days[0], { day: "numeric", month: "short" })} – {fmtDate(days[6], { day: "numeric", month: "short" })}</p>
              <button onClick={() => setWeekStart(weekStart + 7)} className="rounded-lg p-1.5 text-muted hover:bg-white/10 hover:text-ink" aria-label="Next week"><ChevronRight className="h-4 w-4" /></button>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setWeekStart(0)} className="text-[10px] font-semibold text-violet-300">This week</button>
              <button onClick={() => setAddOpen(true)} className="btn-ghost btn-sm"><Plus className="h-3.5 w-3.5" /> Add task</button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 p-2">
            {days.map((d) => {
              const dt = new Date(d + "T12:00:00");
              const count = tasks.filter((t) => t.date === d).length;
              const doneCount = tasks.filter((t) => t.date === d && t.done).length;
              const hasExam = exams.some((e) => e.date === d);
              return (
                <button key={d} onClick={() => setSelected(d)} className={cn("rounded-xl border px-1 py-2 text-center transition-colors", selected === d ? "border-violet-400/60 bg-violet-500/15" : "border-transparent hover:bg-white/5")}>
                  <p className="text-[9px] uppercase tracking-wider text-muted">{dt.toLocaleDateString("en-GB", { weekday: "short" })}</p>
                  <p className="text-sm font-bold">{dt.getDate()}</p>
                  <div className="mt-1 flex justify-center gap-0.5">
                    {Array.from({ length: Math.min(3, count) }).map((_, i) => <span key={i} className={cn("h-1 w-1 rounded-full", i < doneCount ? "bg-emerald-400" : "bg-violet-400/60")} />)}
                    {hasExam ? <span className="h-1 w-1 rounded-full bg-rose-400" /> : null}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="border-t border-line/50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold">{selected === today ? "Today" : fmtDate(selected, { weekday: "long", day: "numeric", month: "long" })}</p>
                <p className="text-[11px] text-muted">{dayTasks.length ? `${done} of ${dayTasks.length} complete · ${dayTasks.reduce((s, t) => s + t.duration, 0)} min scheduled` : "No blocks scheduled"}</p>
              </div>
              <button onClick={() => setAddOpen(true)} className="text-[11px] font-semibold text-violet-300"><Plus className="mr-0.5 inline h-3 w-3" /> Add</button>
            </div>
            {dayTasks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line/60 p-6 text-center">
                <CalendarRange className="mx-auto mb-2 h-6 w-6 text-violet-300" />
                <p className="text-sm font-semibold">A clear page</p>
                <p className="mx-auto mt-1 max-w-xs text-xs text-muted">Generate a plan, add a task, or use Rescue My Day for a lighter restart.</p>
                <button onClick={() => generate(7)} className="btn-primary btn-sm mt-3">Build my plan</button>
              </div>
            ) : (
              <ul className="space-y-1.5">
                {dayTasks.map((t) => {
                  const Icon = KIND_ICONS[t.kind] || BookOpen;
                  return (
                    <li key={t.id} className={cn("group flex items-center gap-3 rounded-xl border border-transparent px-2 py-2 hover:border-line/60 hover:bg-white/[0.03]", Boolean(t.done) && "opacity-80")}>
                      <span className="w-14 shrink-0 text-[10px] font-medium text-muted">{fmtTime(t.start_min)}</span>
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-violet-500/10 text-violet-300"><Icon className="h-3 w-3" /></span>
                      <button onClick={() => toggle(t)} aria-label={t.done ? "Mark not done" : "Mark done"} className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-md border", t.done ? "border-emerald-400 bg-emerald-400 text-white" : "border-line/70 hover:border-violet-400")}>{t.done ? <Check className="h-3 w-3" /> : null}</button>
                      <div className="min-w-0 flex-1">
                        <p className={cn("truncate text-sm", Boolean(t.done) && "line-through")}>{t.title}</p>
                        <p className="text-[10px] text-muted">{t.subject || t.kind} · {t.duration} min</p>
                      </div>
                      {t.source === "manual" ? <button onClick={() => remove(t)} className="text-muted opacity-0 transition-opacity hover:text-rose-300 group-hover:opacity-100" aria-label="Delete task"><Trash2 className="h-3.5 w-3.5" /></button> : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        <div className="space-y-4">
          <section className="card p-5">
            <div className="flex items-center justify-between">
              <div><h2 className="text-sm font-bold">Weekly balance</h2><p className="text-[11px] text-muted">Planned minutes by subject</p></div>
              <ProgressRing value={Math.min(100, Math.round((allocation.reduce((s, a) => s + a[1], 0) / Math.max(1, studyHours * 60 * 7)) * 100))} size={54} stroke={5}>
                <span className="text-[9px] font-bold">{Math.min(100, Math.round((allocation.reduce((s, a) => s + a[1], 0) / Math.max(1, studyHours * 60 * 7)) * 100))}%</span>
              </ProgressRing>
            </div>
            <div className="mt-3 space-y-2.5">
              {allocation.length ? allocation.map(([subject, mins]) => (
                <div key={subject}>
                  <div className="flex justify-between text-[11px]"><span className={cn("font-medium", weak.includes(subject) && "text-amber-200")}>{subject}{weak.includes(subject) ? " · focus" : ""}</span><span className="text-muted">{Math.round(mins / 6) / 10}h</span></div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10"><div className={cn("h-full rounded-full bg-gradient-to-r", weak.includes(subject) ? "from-amber-400 to-orange-400" : "from-violet-400 to-blue-400")} style={{ width: `${(mins / maxAlloc) * 100}%` }} /></div>
                </div>
              )) : <p className="py-4 text-center text-xs text-muted">Generate a plan to see your subject balance.</p>}
            </div>
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Goals</h2>
              <button onClick={() => setGoalOpen(true)} className="text-[11px] font-semibold text-violet-300"><Plus className="mr-0.5 inline h-3 w-3" /> New</button>
            </div>
            <div className="mt-3 space-y-2.5">
              {initialGoals.length ? initialGoals.slice(0, 4).map((g) => {
                const p = Math.min(100, Math.round((g.current / g.target) * 100));
                return (
                  <div key={g.id} className="rounded-xl border border-line/50 bg-white/[0.025] p-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold">{g.title}</p>
                      <button onClick={() => startTransition(async () => { await deleteGoalAction(g.id); window.location.reload(); })} className="text-muted hover:text-rose-300" aria-label="Delete goal"><X className="h-3 w-3" /></button>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-cyan-300" style={{ width: `${p}%` }} /></div>
                    <div className="mt-1 flex items-center justify-between">
                      <p className="text-[10px] text-muted">{g.current} / {g.target} {g.metric}{g.due ? ` · ${relDay(g.due)}` : ""}</p>
                      <div className="flex gap-1">
                        <button onClick={() => bumpGoal(g, 1)} className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold hover:bg-violet-500/30">+1</button>
                        <button onClick={() => bumpGoal(g, -1)} className="rounded bg-white/5 px-1.5 py-0.5 text-[9px] text-muted hover:text-ink">-1</button>
                      </div>
                    </div>
                  </div>
                );
              }) : <p className="rounded-xl border border-dashed border-line/60 px-3 py-5 text-center text-[11px] text-muted">No goals yet. Add a number you can actually track.</p>}
            </div>
          </section>

          <section className="rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/10 to-transparent p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-violet-200"><Zap className="h-4 w-4" /> Planner promise</div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted">Missed blocks don't roll over automatically. Use <strong className="text-ink">Rescue My Day</strong> and we'll rebuild only the remaining time — no guilt pile-up.</p>
            {upcomingExam ? <p className="mt-2 text-[11px] text-amber-200">Next: {upcomingExam.title} · {examDays !== null ? `${examDays} days` : ""}</p> : null}
          </section>
        </div>
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add a study block" description="Anything you want to protect time for.">
        <form onSubmit={submitTask} className="space-y-3">
          <div><label className="label" htmlFor="title">Task</label><input id="title" name="title" required className="input" placeholder="Revise chapter 4 — Thermodynamics" /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label" htmlFor="subject">Subject</label><select id="subject" name="subject" className="input">{subjects.length ? subjects.map((s) => <option key={s}>{s}</option>) : <option>General</option>}</select></div>
            <div><label className="label" htmlFor="duration">Minutes</label><input id="duration" name="duration" type="number" min={5} max={240} defaultValue={45} className="input" /></div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label" htmlFor="date">Date</label><input id="date" name="date" type="date" defaultValue={selected} className="input" /></div>
            <div><label className="label" htmlFor="time">Start time</label><input id="time" name="time" type="time" defaultValue="17:00" className="input" /></div>
          </div>
          <button type="submit" className="btn-primary w-full">Add to timetable</button>
        </form>
      </Modal>

      <Modal open={goalOpen} onClose={() => setGoalOpen(false)} title="Add a goal" description="Small, measurable, with a deadline.">
        <form onSubmit={submitGoal} className="space-y-3">
          <div><label className="label" htmlFor="gtitle">Goal</label><input id="gtitle" name="title" required className="input" placeholder="Finish 20 maths practice questions" /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label" htmlFor="metric">Measure</label><select id="metric" name="metric" className="input"><option value="sessions">Sessions</option><option value="minutes">Minutes</option><option value="quizzes">Quizzes</option><option value="pages">Pages</option><option value="custom">Custom</option></select></div>
            <div><label className="label" htmlFor="target">Target</label><input id="target" name="target" type="number" min={1} defaultValue={10} className="input" /></div>
          </div>
          <div><label className="label" htmlFor="due">By when</label><input id="due" name="due" type="date" className="input" /></div>
          <button type="submit" className="btn-primary w-full">Create goal</button>
        </form>
      </Modal>
    </div>
  );
}
