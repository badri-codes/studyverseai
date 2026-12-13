import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Bot, Check, Gamepad2, Sparkles, Timer } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "@/components/auth/AuthForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const current = await getCurrentUser();
  if (current) redirect(current.profile.onboarded ? "/dashboard" : "/onboarding");
  const { next } = await searchParams;
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Back home</Link>
          <div className="mb-7">
            <span className="chip"><Sparkles className="h-3 w-3" /> Welcome back</span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight">Your universe is waiting.</h1>
            <p className="mt-2 text-sm text-muted">Sign in to pick up exactly where you left off — streak, plan and all.</p>
          </div>
          <LoginForm next={next && next.startsWith("/") ? next : "/dashboard"} />
          <div className="mt-8 rounded-2xl border border-line/60 bg-white/[0.02] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">A gentle reminder</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">Missing a day doesn't erase progress. Your streak is a nudge, never a punishment.</p>
          </div>
        </div>
      </div>
      <div className="relative hidden overflow-hidden border-l border-line/50 lg:block">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-600/25 via-indigo-600/10 to-blue-500/20" />
        <div className="absolute inset-0 bg-grid opacity-60" />
        <div className="relative flex h-full flex-col justify-center p-14">
          <h2 className="max-w-sm text-4xl font-extrabold leading-tight tracking-tight">Everything your study life needs. Nothing it doesn't.</h2>
          <div className="mt-8 space-y-4">
            {[
              { icon: Bot, title: "A tutor with patience", text: "Ask the same question six ways until it clicks." },
              { icon: Timer, title: "Focus that rewards you", text: "Sessions, streaks, coins and honest reflection." },
              { icon: Gamepad2, title: "Revision as play", text: "Boss battles and speed tests from your syllabus." },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
                  <span className="rounded-xl bg-violet-500/20 p-2 text-violet-200"><Icon className="h-4 w-4" /></span>
                  <div><p className="text-sm font-semibold">{f.title}</p><p className="text-xs text-muted">{f.text}</p></div>
                </div>
              );
            })}
          </div>
          <div className="mt-10 flex items-center gap-2 text-xs text-muted"><Check className="h-4 w-4 text-emerald-400" /> Free to run · your data stays yours</div>
        </div>
      </div>
    </div>
  );
}
