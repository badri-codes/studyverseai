import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight, BookOpenCheck, Bot, CalendarRange, Check, Gamepad2, GraduationCap, HeartPulse, Lock,
  Music4, NotebookPen, Play, ShieldCheck, Sigma, Sparkles, Timer, Video, Zap,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { LIFE_PROBLEMS } from "@/lib/content";
import { ProgressRing } from "@/components/ui/Primitives";

const FEATURES = [
  { icon: Bot, title: "A patient personal teacher", text: "Ask anything, in any language. Get simple explanations, worked steps, real-life examples, stories or a diagram — then test yourself.", accent: "from-violet-500/25 to-indigo-500/5" },
  { icon: CalendarRange, title: "A planner that adapts", text: "Realistic blocks around school, sleep and meals. Miss a day? Rescue My Day rebuilds it without the guilt or the overload.", accent: "from-blue-500/25 to-cyan-500/5" },
  { icon: Timer, title: "Focus that feels winnable", text: "Pomodoro, deep-work sessions and distraction goals. Streaks, coins and honest screen-time reflection — not false blocking promises.", accent: "from-amber-500/25 to-orange-500/5" },
  { icon: Gamepad2, title: "Revision as a game", text: "Quiz battles, chapter bosses, speed runs, formula matching and word scrambles built from your actual subjects.", accent: "from-emerald-500/25 to-teal-500/5" },
  { icon: Video, title: "Lectures into notes", text: "Upload audio or video, get a timestamped transcript and structured notes. Export clean PDFs for revision.", accent: "from-sky-500/25 to-blue-500/5" },
  { icon: Sigma, title: "Formulas you actually keep", text: "Spaced repetition shows each formula again right before you'd forget it. Track weak ones and practise daily.", accent: "from-fuchsia-500/25 to-pink-500/5" },
];

const WORKFLOW = [
  { step: "01", title: "Tell us about your world", text: "Grade, board, subjects, exam dates, sleep, screen time and the chapters that feel impossible." },
  { step: "02", title: "Get your universe built", text: "A personal timetable, focus targets, revision queue and daily missions — all shaped around your real life." },
  { step: "03", title: "Show up, small and often", text: "Study, play, ask, revise. Your streak, XP and confidence grow while Sage keeps an eye on the bigger picture." },
];

export default async function LandingPage() {
  const current = await getCurrentUser();
  if (current?.profile.onboarded) redirect("/dashboard");
  if (current) redirect("/onboarding");

  return (
    <div className="min-h-dvh overflow-x-hidden">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#08061a]/60 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 via-indigo-500 to-blue-500 shadow-glow">
              <Sparkles className="h-5 w-5 text-white" />
            </span>
            <span className="text-[15px] font-extrabold tracking-tight text-white">STUDYVERSE <span className="gradient-text">AI</span></span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-white/60 sm:flex">
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#life" className="hover:text-white">Life upgrades</a>
            <a href="#how" className="hover:text-white">How it works</a>
            <a href="#trust" className="hover:text-white">Privacy</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-white/70 hover:text-white sm:block">Sign in</Link>
            <Link href="/signup" className="btn-primary !px-3.5 !py-2 text-xs sm:text-sm">Start free <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
        </div>
      </header>

      <main className="relative">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[700px] bg-grid" />
        <section className="relative mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pt-20">
          <div className="animate-slideUp">
            <span className="chip !border-white/15 !bg-white/5 !text-white/80"><Sparkles className="h-3 w-3 text-violet-300" /> Your study life, finally in one universe</span>
            <h1 className="mt-5 text-[2.6rem] font-extrabold leading-[1.06] tracking-tight text-white sm:text-6xl">
              Study smarter.<br />
              <span className="gradient-text">Live lighter.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/65 sm:text-lg">
              STUDYVERSE AI is your personal teacher, planner, focus coach and study arcade. Understand hard topics, build a timetable you can actually follow, and turn revision into something you want to do.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className="btn-primary !px-6 !py-3 text-base">Create your universe <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/login" className="btn-ghost !border-white/15 !bg-white/5 !px-6 !py-3 text-base !text-white">I already have an account</Link>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/50">
              <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-400" /> No subscription</span>
              <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-400" /> Works without an AI key</span>
              <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-emerald-400" /> Your data, deletable</span>
            </div>
          </div>

          <div className="relative animate-slideUp" style={{ animationDelay: "120ms" }}>
            <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-tr from-violet-600/25 via-indigo-500/10 to-cyan-400/20 blur-3xl" />
            <div className="card relative overflow-hidden !border-white/15 !bg-white/[0.06] p-5 backdrop-blur-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-white/40">Tuesday · 4:32 PM</p>
                  <p className="mt-1 text-lg font-bold text-white">Good afternoon, Aarav 👋</p>
                </div>
                <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-[10px] font-bold text-amber-200">🔥 12-day streak</span>
              </div>
              <div className="mt-4 grid grid-cols-[auto_1fr] items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <ProgressRing value={72} size={104} stroke={8}>
                  <span className="text-[9px] uppercase tracking-wider text-white/40">Focus</span>
                  <span className="text-xl font-extrabold text-white">64m</span>
                </ProgressRing>
                <div>
                  <p className="text-xs font-semibold text-white">Physics exam in 6 days</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-white/50">Sage suggests: 25 min on Ray Optics, then a 5-question speed test while it's fresh.</p>
                  <div className="mt-2 flex gap-1.5">
                    <span className="rounded-lg bg-violet-500/20 px-2 py-1 text-[9px] font-semibold text-violet-200">Start focus</span>
                    <span className="rounded-lg bg-white/5 px-2 py-1 text-[9px] font-semibold text-white/60">Rescue my day</span>
                  </div>
                </div>
              </div>
              <div className="mt-3 space-y-2">
                {[
                  { t: "5:00 PM", n: "Ray Optics — targeted practice", tag: "Physics", done: false, color: "text-amber-300" },
                  { t: "5:45 PM", n: "Active recall: Integrals", tag: "Maths", done: true, color: "text-emerald-300" },
                  { t: "7:00 PM", n: "Formula Vault — 6 due", tag: "Review", done: false, color: "text-sky-300" },
                ].map((row) => (
                  <div key={row.n} className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2.5">
                    <span className={`grid h-4 w-4 place-items-center rounded border ${row.done ? "border-emerald-400 bg-emerald-400" : "border-white/20"}`}>{row.done ? <Check className="h-2.5 w-2.5 text-[#08061a]" /> : null}</span>
                    <span className="w-12 text-[10px] text-white/40">{row.t}</span>
                    <span className={`flex-1 truncate text-[11px] font-medium text-white/80 ${row.done ? "line-through opacity-50" : ""}`}>{row.n}</span>
                    <span className={`text-[9px] font-semibold ${row.color}`}>{row.tag}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-violet-400/20 bg-gradient-to-r from-violet-500/15 to-transparent px-3 py-2.5">
                <Zap className="h-4 w-4 text-violet-300" />
                <p className="text-[10px] text-white/60"><span className="font-semibold text-white">+120 XP</span> this week · Level 7</p>
                <div className="ml-auto h-1.5 w-20 overflow-hidden rounded-full bg-white/10"><div className="h-full w-2/3 rounded-full bg-gradient-to-r from-violet-400 to-cyan-300" /></div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="chip !border-white/15 !bg-white/5 !text-white/70">Everything, connected</span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">One calm home for the whole student</h2>
            <p className="mt-3 text-sm leading-relaxed text-white/55 sm:text-base">Not another school portal. A companion that knows your syllabus, your energy and your goals — and quietly joins the dots.</p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/30 hover:bg-white/[0.055]">
                  <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-500/10 blur-2xl transition-opacity group-hover:opacity-100" />
                  <span className={`grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br ${f.accent} text-violet-200`}><Icon className="h-5 w-5" /></span>
                  <h3 className="mt-4 font-bold text-white">{f.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-white/55">{f.text}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              { icon: NotebookPen, title: "Notes Organiser", text: "OCR handwriting, auto flashcards, PDF export." },
              { icon: GraduationCap, title: "Exam Centre", text: "Countdowns, syllabus checklists, timed practice." },
              { icon: Music4, title: "Memory Music", text: "Turn formulas into raps, jingles and rhymes." },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" />
                  <div><p className="text-sm font-semibold text-white">{f.title}</p><p className="text-[11px] text-white/45">{f.text}</p></div>
                </div>
              );
            })}
          </div>
        </section>

        <section id="life" className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="card overflow-hidden !border-white/10 !bg-gradient-to-br !from-white/[0.06] !to-white/[0.02] p-6 sm:p-10">
            <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <span className="chip !border-white/15 !bg-white/5 !text-white/70"><HeartPulse className="h-3 w-3" /> Student life, upgraded</span>
                <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white">20 real problems.<br /><span className="gradient-text">One gentle system.</span></h2>
                <p className="mt-3 text-sm leading-relaxed text-white/55">Phone addiction, late sleep, missed revisions, low confidence, messy notes, wasted weekends — each gets its own dashboard, daily mission and progress trail. No shame. Just next steps.</p>
                <Link href="/signup" className="btn-primary mt-6">Start your upgrade <ArrowRight className="h-4 w-4" /></Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {LIFE_PROBLEMS.map((p) => (
                  <span key={p.key} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-white/70 transition-colors hover:border-violet-400/40 hover:text-white">
                    {p.title}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="chip !border-white/15 !bg-white/5 !text-white/70">Three steps</span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Built around your real week</h2>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {WORKFLOW.map((w) => (
              <div key={w.step} className="relative rounded-3xl border border-white/10 bg-white/[0.03] p-6">
                <span className="text-4xl font-black text-white/10">{w.step}</span>
                <h3 className="mt-2 font-bold text-white">{w.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-white/50">{w.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="trust" className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { icon: ShieldCheck, title: "Honest AI, always", text: "No fake transcripts, no invented quiz results and no promised exam questions. If a provider key is missing, we say so plainly." },
              { icon: Lock, title: "Keys stay server-side", text: "AI calls run through server actions. Your .env secrets are never shipped to the browser." },
              { icon: BookOpenCheck, title: "Private by default", text: "Every query is scoped to your account. Export all your data or delete your account and records from Settings." },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <div key={t.title} className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
                  <Icon className="h-5 w-5 text-emerald-300" />
                  <h3 className="mt-3 text-sm font-bold text-white">{t.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/50">{t.text}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-12 rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-600/25 via-indigo-600/10 to-transparent p-8 text-center sm:p-12">
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Your next study session<br />can feel different.</h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-white/60">Set up your universe in two minutes. Everything is free to run locally — bring a free AI provider key when you're ready for live tutoring.</p>
            <Link href="/signup" className="btn-primary mt-6 !px-7 !py-3 text-base">Create your free account <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-white/40 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-violet-300" /> STUDYVERSE AI · study companion, not a score promise</div>
          <div className="flex gap-4"><Link href="/login" className="hover:text-white">Sign in</Link><Link href="/signup" className="hover:text-white">Create account</Link></div>
        </div>
      </footer>
    </div>
  );
}
