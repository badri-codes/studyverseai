import { cn } from "./Primitives";

export function BarSeries({
  data,
  height = 120,
  suffix = "",
  accent = "from-violet-500 to-indigo-400",
  emptyLabel = "No data yet",
}: {
  data: { label: string; value: number }[];
  height?: number;
  suffix?: string;
  accent?: string;
  emptyLabel?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (!data.length) return <p className="py-10 text-center text-sm text-muted">{emptyLabel}</p>;
  return (
    <div>
      <div className="flex items-end gap-2 sm:gap-3" style={{ height }}>
        {data.map((d) => (
          <div key={d.label} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span className="text-[10px] font-semibold text-muted opacity-0 transition-opacity group-hover:opacity-100">{d.value}{suffix}</span>
            <div
              className={cn("w-full max-w-[38px] rounded-t-lg bg-gradient-to-t transition-all duration-500 group-hover:brightness-125", accent)}
              style={{ height: `${Math.max(d.value > 0 ? 6 : 2, (d.value / max) * 100)}%` }}
              title={`${d.label}: ${d.value}${suffix}`}
              role="img"
              aria-label={`${d.label}: ${d.value}${suffix}`}
            />
            <span className="truncate text-[10px] text-muted">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LineChart({
  points,
  labels,
  height = 160,
  suffix = "",
}: {
  points: number[];
  labels?: string[];
  height?: number;
  suffix?: string;
}) {
  if (!points.length) return <p className="py-10 text-center text-sm text-muted">No data yet</p>;
  const w = 560;
  const h = 160;
  const pad = 12;
  const max = Math.max(1, ...points);
  const min = 0;
  const step = points.length > 1 ? (w - pad * 2) / (points.length - 1) : 0;
  const coords = points.map((p, i) => {
    const x = pad + i * step;
    const y = h - pad - ((p - min) / Math.max(1, max - min)) * (h - pad * 2);
    return { x, y, v: p };
  });
  const path = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const area = `${path} L${coords[coords.length - 1].x.toFixed(1)},${h - pad} L${coords[0].x.toFixed(1)},${h - pad} Z`;
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height }} role="img" aria-label="Trend chart">
        <defs>
          <linearGradient id="sv-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity=".35" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="sv-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#sv-area)" />
        <path d={path} fill="none" stroke="url(#sv-line)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {coords.map((c, i) => (
          <g key={i}>
            <circle cx={c.x} cy={c.y} r="3.5" fill="#0b0718" stroke="#a78bfa" strokeWidth="2" />
            <title>{`${labels?.[i] ?? `Point ${i + 1}`}: ${c.v}${suffix}`}</title>
          </g>
        ))}
      </svg>
      {labels && labels.length > 0 ? (
        <div className="mt-1 flex justify-between text-[10px] text-muted">
          {labels.map((l, i) => <span key={i}>{l}</span>)}
        </div>
      ) : null}
    </div>
  );
}

export function MiniBars({ values, className }: { values: number[]; className?: string }) {
  const max = Math.max(1, ...values);
  return (
    <div className={cn("flex h-8 items-end gap-1", className)} aria-hidden="true">
      {values.map((v, i) => (
        <div key={i} className="w-1.5 rounded-sm bg-violet-400/70" style={{ height: `${Math.max(8, (v / max) * 100)}%` }} />
      ))}
    </div>
  );
}
