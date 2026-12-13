"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { BookOpen, Check, Coffee, Dumbbell, ListTodo, Moon, RotateCcw, Sparkles, Target, Trash2, Utensils, Wand2 } from "lucide-react";
import { generatePlanAction, toggleTaskAction, deleteTaskAction } from "@/app/actions/study";
import type { Task } from "@/lib/types";
import { fmtTime } from "@/lib/format";
import { cn } from "@/components/ui/Primitives";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  study: BookOpen,
  revision: RotateCcw,
  meal: Utensils,
  exercise: Dumbbell,
  "exam-prep": Target,
  "wind-down": Moon,
  break: Coffee,
};

export function TodayTasks({ tasks: initial, date, compact = false }: { tasks: Task[]; date: string; compact?: boolean }) {
  const [tasks, setTasks] = useState(initial);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function toggle(task: Task) {
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: t.done ? 0 : 1 } : t)));
    startTransition(async () => {
      const res = await toggleTaskAction(task.id);
      if (!res.ok) {
        setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: task.done } : t)));
        setMessage(res.error || "Could not update that task.");
        return;
      }
      if (res.newAchievements?.length) setMessage(`Achievement unlocked: ${res.newAchievements[0].name}!`);
      else if (res.data?.done) setMessage("+15 XP · nice work");
      setTimeout(() => setMessage(null), 2600);
    });
  }

  function remove(task: Task) {
    setTasks((prev) => prev.filter((t) => t.id !== task.id));
    startTransition(async () => {
      const res = await deleteTaskAction(task.id);
      if (!res.ok) setMessage(res.error || "Could not delete.");
    });
  }

  function generate() {
    startTransition(async () => {
      const res = await generatePlanAction(7);
      if (res.ok) {
        setMessage(res.message || "Plan generated.");
        window.location.reload();
      } else setMessage(res.error || "Could not generate a plan.");
    });
  }

  const done = tasks.filter((t) => t.done).length;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs text-muted">{tasks.length ? `${done} of ${tasks.length} complete` : "Nothing scheduled"}</p>
        {message ? <span className="animate-pop rounded-full bg-violet-500/15 px-2.5 py-1 text-[11px] font-semibold text-violet-200">{message}</span> : null}
      </div>
      {tasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line/70 px-5 py-8 text-center">
          <ListTodo className="mx-auto mb-2 h-6 w-6 text-violet-300" />
          <p className="text-sm font-semibold">Today is a blank page</p>
          <p className="mx-auto mt-1 max-w-xs text-xs text-muted">Let the planner build a realistic timetable around your school hours, sleep and exams.</p>
          <button onClick={generate} disabled={pending} className="btn-primary btn-sm mt-3">
            <Wand2 className="h-3.5 w-3.5" /> Generate my week
          </button>
        </div>
      ) : (
        <ul className="space-y-1.5">
          {tasks.map((task) => {
            const Icon = ICONS[task.kind] || BookOpen;
            return (
              <li key={task.id} className={cn("group flex items-center gap-3 rounded-xl border border-transparent px-2 py-2 transition-colors hover:border-line/60 hover:bg-white/[0.03]", Boolean(task.done) && "opacity-80")}>
                <button
                  onClick={() => toggle(task)}
                  disabled={pending}
                  aria-label={task.done ? `Mark ${task.title} as not done` : `Complete ${task.title}`}
                  className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-all", task.done ? "border-emerald-400 bg-emerald-400/90 text-white" : "border-line/80 hover:border-violet-400")}
                >
                  {task.done ? <Check className="h-3 w-3" /> : null}
                </button>
                <div className="w-14 shrink-0 text-[11px] font-medium text-muted">{fmtTime(task.start_min)}</div>
                <Icon className="hidden h-3.5 w-3.5 shrink-0 text-violet-300 sm:block" />
                <div className="min-w-0 flex-1">
                  <p className={cn("truncate text-sm font-medium", Boolean(task.done) && "line-through")}>{task.title}</p>
                  <p className="truncate text-[11px] text-muted">{task.kind === "study" || task.kind === "revision" ? `${task.subject || "General"} · ${task.duration} min` : `${task.duration} min`}</p>
                </div>
                {task.kind === "study" || task.kind === "revision" ? (
                  <Link href={`/focus?task=${encodeURIComponent(task.title)}&subject=${encodeURIComponent(task.subject)}&minutes=${task.duration}`} className="hidden rounded-lg border border-line/60 px-2 py-1 text-[10px] font-semibold text-muted hover:text-ink sm:block">
                    Focus
                  </Link>
                ) : null}
                {task.source === "manual" ? (
                  <button onClick={() => remove(task)} className="hidden text-muted hover:text-rose-300 group-hover:block" aria-label={`Delete ${task.title}`}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
      {!compact && tasks.length > 0 ? (
        <Link href="/planner" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-violet-300 hover:text-violet-200">
          <Sparkles className="h-3 w-3" /> Open full planner
        </Link>
      ) : null}
      <p className="sr-only">{date}</p>
    </div>
  );
}
