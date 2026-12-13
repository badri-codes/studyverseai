"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";
import { loginAction, signupAction, type AuthState } from "@/app/actions/auth";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary w-full !py-3">
      {pending ? <><Loader2 className="h-4 w-4 animate-spin" /> Please wait…</> : <>{label} <ArrowRight className="h-4 w-4" /></>}
    </button>
  );
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="mt-1 text-[11px] font-medium text-rose-300">{msg}</p>;
}

export function LoginForm({ next = "/dashboard" }: { next?: string }) {
  const [state, action] = useActionState<AuthState, FormData>(loginAction, {});
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="space-y-4" noValidate>
      {state.error ? (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}
        </div>
      ) : null}
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="email" className="label">Email</label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" className="input !pl-9" />
        </div>
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input id="password" name="password" type={show ? "text" : "password"} autoComplete="current-password" required placeholder="Your password" className="input !pl-9 pr-10" />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-ink">
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>
      <SubmitButton label="Sign in" />
      <p className="text-center text-xs text-muted">New here? <Link href="/signup" className="font-semibold text-violet-300 hover:text-violet-200">Create your universe</Link></p>
    </form>
  );
}

export function SignupForm() {
  const [state, action] = useActionState<AuthState, FormData>(signupAction, {});
  const [show, setShow] = useState(false);
  const [consent, setConsent] = useState(false);
  return (
    <form action={action} className="space-y-4" noValidate>
      {state.error ? (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}
        </div>
      ) : null}
      <div>
        <label htmlFor="name" className="label">Your name</label>
        <div className="relative">
          <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input id="name" name="name" required autoComplete="name" placeholder="Aarav Sharma" className="input !pl-9" />
        </div>
        <FieldError msg={state.fieldErrors?.name} />
      </div>
      <div>
        <label htmlFor="email" className="label">Email</label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className="input !pl-9" />
        </div>
        <FieldError msg={state.fieldErrors?.email} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="password" className="label">Password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input id="password" name="password" type={show ? "text" : "password"} required autoComplete="new-password" minLength={8} placeholder="8+ chars, 1 number" className="input !pl-9 pr-9" />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-ink">
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <FieldError msg={state.fieldErrors?.password} />
        </div>
        <div>
          <label htmlFor="confirm" className="label">Confirm</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input id="confirm" name="confirm" type={show ? "text" : "password"} required autoComplete="new-password" placeholder="Repeat password" className="input !pl-9" />
          </div>
          <FieldError msg={state.fieldErrors?.confirm} />
        </div>
      </div>
      <label className="flex items-start gap-2.5 rounded-xl border border-line/60 bg-white/[0.02] p-3 text-[11px] leading-relaxed text-muted">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required className="mt-0.5 h-3.5 w-3.5 accent-violet-500" />
        <span>I'm 13 or older and agree to keep this account for my own study use. This app is a study companion, not a substitute for a teacher or professional advice.</span>
      </label>
      <button type="submit" disabled={!consent} className="btn-primary w-full !py-3">
        Create my account <ArrowRight className="h-4 w-4" />
      </button>
      <p className="text-center text-xs text-muted">Already have one? <Link href="/login" className="font-semibold text-violet-300 hover:text-violet-200">Sign in</Link></p>
    </form>
  );
}
