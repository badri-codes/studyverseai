"use client";

import { useState, useTransition } from "react";
import { Check, Sparkles } from "lucide-react";
import { toggleLifeTaskAction } from "@/app/actions/study";
import { cn } from "@/components/ui/Primitives";

export function DailyChallenge({
  problem,
  done: initial,
}: {
  problem: { key: string; title: string; dailyChallenge: string; subtitle: string };
  done: boolean;
}) {
  const [done, setDone] = useState(initial);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle() {
    const next = !done;
    setDone(next);
    startTransition(async () => {
      const res = await toggleLifeTaskAction(problem.key);
      if (!res.ok) {
        setDone(!next);
        setError(res.error || "Could not update the challenge.");
      }
    });
  }

  return (
    <div className="rounded-2xl border border-violet-500/25 bg-gradient-to-br from-violet-500/15 via-indigo-500/5 to-transparent p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="chip !bg-white/5 !text-[10px] !border-white/10"><Sparkles className="h-3 w-3" /> Daily mission</span>
        <span className="text-[10px] uppercase tracking-wider text-muted">{problem.title}</span>
      </div>
      <p className="mt-2.5 text-sm font-medium leading-snug">{problem.dailyChallenge}</p>
      <p className="mt-1 text-[11px] text-muted">{problem.subtitle}</p>
      <button
        onClick={toggle}
        disabled={pending}
        className={cn("mt-3 flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors", done ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-200" : "border-violet-400/40 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25")}
      >
        {done ? <><Check className="h-3.5 w-3.5" /> Completed · +10 XP</> : "Mark this challenge done"}
      </button>
      {error ? <p className="mt-2 text-[11px] text-rose-300">{error}</p> : null}
    </div>
  );
}
