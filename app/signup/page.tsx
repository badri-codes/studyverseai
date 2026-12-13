import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Check, Sparkles, Star } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { SignupForm } from "@/components/auth/AuthForm";

export default async function SignupPage() {
  const current = await getCurrentUser();
  if (current) redirect(current.profile.onboarded ? "/dashboard" : "/onboarding");
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Back home</Link>
          <div className="mb-6">
            <span className="chip"><Sparkles className="h-3 w-3" /> Free to start</span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight">Create your universe.</h1>
            <p className="mt-2 text-sm text-muted">Two minutes of setup, then a study space that actually knows you.</p>
          </div>
          <SignupForm />
        </div>
      </div>
      <div className="relative hidden overflow-hidden border-l border-line/50 lg:block">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-violet-600/20 to-fuchsia-500/15" />
        <div className="absolute inset-0 bg-grid opacity-60" />
        <div className="relative flex h-full flex-col justify-center p-14">
          <div className="rounded-3xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-xl">
            <div className="flex items-center gap-1 text-amber-300">
              {[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-4 w-4 fill-current" />)}
            </div>
            <p className="mt-3 text-lg font-semibold leading-relaxed">"I stopped opening five different apps. My plan, my formulas and my focus timer finally live together — and the boss battles got me through chemistry."</p>
            <p className="mt-4 text-xs text-muted">A student-perspective scenario, not a paid testimonial.</p>
          </div>
          <div className="mt-8 grid gap-2.5">
            {["Personal onboarding, not a generic dashboard", "AI tutor with six explanation styles", "Focus Guardian that works without extra hardware", "PDF notes from lectures and handwritten pages", "Export or delete everything from Settings"].map((t) => (
              <p key={t} className="flex items-start gap-2 text-sm text-muted"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> {t}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
