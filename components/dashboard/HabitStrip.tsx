"use client";

import { useState, useTransition } from "react";
import { BookOpen, Dumbbell, Droplets, Moon, Sparkles } from "lucide-react";
import { logHabitAction } from "@/app/actions/study";
import { cn } from "@/components/ui/Primitives";

const HABITS = [
  { key: "water", label: "Water", target: 8, unit: "glasses", icon: Droplets, tone: "from-cyan-400/30 to-blue-500/10 text-cyan-300" },
  { key: "reading", label: "Reading", target: 1, unit: "session", icon: BookOpen, tone: "from-amber-400/30 to-orange-500/10 text-amber-300" },
  { key: "exercise", label: "Movement", target: 1, unit: "session", icon: Dumbbell, tone: "from-emerald-400/30 to-teal-500/10 text-emerald-300" },
  { key: "sleep", label: "Wind down", target: 1, unit: "check", icon: Moon, tone: "from-indigo-400/30 to-violet-500/10 text-indigo-300" },
] as const;

export function HabitStrip({ values }: { values: Record<string, number> }) {
  const [state, setState] = useState(values);
  const [pending, startTransition] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  function log(key: string) {
    setState((prev) => ({ ...prev, [key]: (prev[key] || 0) + 1 }));
    startTransition(async () => {
      const res = await logHabitAction(key, 1);
      if (!res.ok) {
        setState((prev) => ({ ...prev, [key]: Math.max(0, (prev[key] || 0) - 1) }));
        setMsg(res.error || "Could not log that.");
      } else {
        setMsg("+5 XP · habit logged");
        setTimeout(() => setMsg(null), 1800);
      }
    });
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        {HABITS.map((h) => {
          const Icon = h.icon;
          const value = state[h.key] || 0;
          const done = value >= h.target;
          return (
            <button
              key={h.key}
              onClick={() => log(h.key)}
              disabled={pending || done}
              className={cn("flex items-center gap-2.5 rounded-xl border border-line/50 bg-gradient-to-br p-2.5 text-left transition-all hover:border-violet-400/40", h.tone, done && "opacity-80")}
            >
              <span className="sr-only">Log </span>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10"><Icon className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-ink">{h.label}</span>
                <span className="block text-[10px] text-muted">{done ? "Done today" : h.target > 1 ? `${value}/${h.target} ${h.unit}` : h.unit}</span>
              </span>
              {done ? <Sparkles className="h-3.5 w-3.5 shrink-0" /> : null}
            </button>
          );
        })}
      </div>
      {msg ? <p className="mt-2 animate-pop text-center text-[11px] font-medium text-violet-300">{msg}</p> : null}
    </div>
  );
}
