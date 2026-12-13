import type { ReactNode } from "react";

export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

export function ProgressRing({
  value,
  size = 132,
  stroke = 10,
  children,
  trackClass = "text-white/10",
}: {
  value: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
  trackClass?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="sv-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="55%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeWidth={stroke} className={trackClass} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#sv-ring-grad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset .8s cubic-bezier(.2,.8,.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  icon,
  accent = "violet",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon: ReactNode;
  accent?: string;
}) {
  const accents: Record<string, string> = {
    violet: "from-violet-500/25 to-indigo-500/10 text-violet-300",
    blue: "from-blue-500/25 to-cyan-500/10 text-blue-300",
    amber: "from-amber-500/25 to-orange-500/10 text-amber-300",
    emerald: "from-emerald-500/25 to-teal-500/10 text-emerald-300",
    rose: "from-rose-500/25 to-pink-500/10 text-rose-300",
  };
  return (
    <div className="card card-hover p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="label-text">{label}</span>
        <span className={cn("rounded-xl bg-gradient-to-br p-2", accents[accent] || accents.violet)}>{icon}</span>
      </div>
      <div className="mt-2 text-2xl font-bold tracking-tight sm:text-[26px]">{value}</div>
      {hint ? <p className="mt-0.5 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export function SectionHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {subtitle ? <p className="text-xs text-muted sm:text-sm">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon, title, description, action }: { icon?: ReactNode; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line/70 bg-white/[0.02] px-6 py-10 text-center">
      {icon ? <div className="mb-3 rounded-2xl bg-violet-500/10 p-3 text-violet-300">{icon}</div> : null}
      <p className="font-semibold">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function Badge({ children, tone = "violet" }: { children: ReactNode; tone?: "violet" | "green" | "amber" | "rose" | "blue" | "muted" }) {
  const tones: Record<string, string> = {
    violet: "bg-violet-500/15 text-violet-200 border-violet-500/30",
    green: "bg-emerald-500/15 text-emerald-200 border-emerald-500/30",
    amber: "bg-amber-500/15 text-amber-200 border-amber-500/30",
    rose: "bg-rose-500/15 text-rose-200 border-rose-500/30",
    blue: "bg-blue-500/15 text-blue-200 border-blue-500/30",
    muted: "bg-white/5 text-muted border-white/10",
  };
  return <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold", tones[tone])}>{children}</span>;
}

export function Markdown({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  let code: string[] = [];
  let inCode = false;

  const inline = (text: string, key: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
    return parts.map((p, i) => {
      if (p.startsWith("**") && p.endsWith("**")) return <strong key={`${key}-${i}`} className="font-semibold text-ink">{p.slice(2, -2)}</strong>;
      if (p.startsWith("`") && p.endsWith("`")) return <code key={`${key}-${i}`} className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.9em]">{p.slice(1, -1)}</code>;
      if (p.startsWith("*") && p.endsWith("*") && p.length > 2) return <em key={`${key}-${i}`}>{p.slice(1, -1)}</em>;
      return <span key={`${key}-${i}`}>{p}</span>;
    });
  };

  const flushList = () => {
    if (!list.length) return;
    blocks.push(
      <ul key={`ul-${blocks.length}`} className="my-2 list-disc space-y-1 pl-5 text-sm text-muted">
        {list.map((item, i) => <li key={i}>{inline(item, `li-${blocks.length}-${i}`)}</li>)}
      </ul>,
    );
    list = [];
  };

  lines.forEach((raw, idx) => {
    const line = raw.trimEnd();
    if (line.trim().startsWith("```")) {
      if (inCode) {
        blocks.push(
          <pre key={`code-${idx}`} className="my-3 overflow-x-auto rounded-xl border border-line/60 bg-black/30 p-3 text-xs text-ink">
            <code>{code.join("\n")}</code>
          </pre>,
        );
        code = [];
        inCode = false;
      } else {
        flushList();
        inCode = true;
      }
      return;
    }
    if (inCode) { code.push(raw); return; }
    if (!line.trim()) { flushList(); return; }
    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      flushList();
      const level = heading[1].length;
      const cls = level <= 2 ? "mt-4 mb-1.5 text-base font-bold" : "mt-3 mb-1 text-sm font-semibold";
      blocks.push(<p key={`h-${idx}`} className={cls}>{inline(heading[2], `h-${idx}`)}</p>);
      return;
    }
    if (/^[-*+]\s+/.test(line)) {
      list.push(line.replace(/^[-*+]\s+/, ""));
      return;
    }
    const num = line.match(/^\d+\.\s+(.*)$/);
    if (num) {
      flushList();
      blocks.push(<p key={`num-${idx}`} className="my-1 pl-1 text-sm text-muted">{inline(line, `num-${idx}`)}</p>);
      return;
    }
    if (/^---+$/.test(line.trim())) { flushList(); blocks.push(<hr key={`hr-${idx}`} className="my-4 border-line/60" />); return; }
    if (line.startsWith(">")) { flushList(); blocks.push(<blockquote key={`q-${idx}`} className="my-2 border-l-2 border-violet-400/60 pl-3 text-sm italic text-muted">{inline(line.slice(1).trim(), `q-${idx}`)}</blockquote>); return; }
    flushList();
    blocks.push(<p key={`p-${idx}`} className="my-1.5 text-sm leading-relaxed text-muted">{inline(line, `p-${idx}`)}</p>);
  });
  flushList();
  return <div className="max-w-none">{blocks}</div>;
}

export function LevelBar({ pct, level }: { pct: number; level: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[11px] text-muted">
        <span className="font-semibold text-ink">Level {level}</span>
        <span>{pct}%</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-blue-400 transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
