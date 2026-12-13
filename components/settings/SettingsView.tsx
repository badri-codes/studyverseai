"use client";

import { useActionState, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertCircle, Brain, Check, Cloud, Database, Download, Eye, EyeOff, KeyRound, Loader2, LogOut,
  Moon, Palette, Save, ShieldCheck, Sparkles, Sun, Target, Trash2, UserRound, Wallet, X, Zap,
} from "lucide-react";
import {
  changePasswordAction, deleteAccountAction, exportDataAction,
} from "@/app/actions/account";
import { logoutAction, saveProfileAction, setThemeAction, type AuthState } from "@/app/actions/auth";
import { updateFocusSettingsAction } from "@/app/actions/study";
import { BOARDS, LANGUAGES, SUBJECT_PRESETS } from "@/lib/content";
import type { Profile } from "@/lib/types";
import { cn } from "@/components/ui/Primitives";
import { Modal } from "@/components/ui/Modal";
import { fmtDate } from "@/lib/format";

function parseList(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function SettingsView({
  user, profile, ai, aiUsed, counts, noteSubjects,
}: {
  user: { name: string; email: string; created_at: string };
  profile: Profile;
  ai: { configured: boolean; provider: string | null; model: string | null; limit: number };
  aiUsed: number;
  counts: { tasks: number; notes: number; focus: number; quizzes: number; materials: number; achievements: number };
  noteSubjects: string[];
}) {
  const [state, formAction, savingProfile] = useActionState<AuthState, FormData>(saveProfileAction, {});
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(() => parseList(profile.subjects));
  const [weakSubjects, setWeakSubjects] = useState<string[]>(() => parseList(profile.weak_subjects));
  const [focusTarget, setFocusTarget] = useState(profile.focus_target);
  const [distractionBudget, setDistractionBudget] = useState(profile.distraction_budget);
  const [theme, setTheme] = useState(profile.theme === "light" ? "light" : "dark");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [passwordForm, setPasswordForm] = useState({ current: "", next: "", confirm: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const subjectChoices = useMemo(() => {
    const set = new Set<string>([...SUBJECT_PRESETS, ...selectedSubjects, ...noteSubjects]);
    return Array.from(set);
  }, [selectedSubjects, noteSubjects]);

  function toggleSubject(subject: string) {
    setSelectedSubjects((prev) => {
      const next = prev.includes(subject) ? prev.filter((s) => s !== subject) : [...prev, subject];
      setWeakSubjects((weak) => weak.filter((w) => next.includes(w)));
      return next;
    });
  }

  function say(text: string) {
    setNotice(text);
    setTimeout(() => setNotice(null), 4200);
  }

  function applyTheme(next: "dark" | "light") {
    setTheme(next);
    document.documentElement.classList.toggle("light", next === "light");
    document.cookie = `sv_theme=${next}; path=/; max-age=31536000; samesite=lax`;
    startTransition(async () => {
      const res = await setThemeAction(next);
      if (!res.ok) setError(res.error || "Could not save the theme.");
      else say(`${next === "light" ? "Light" : "Dark"} mode saved.`);
    });
  }

  function saveFocus() {
    startTransition(async () => {
      const res = await updateFocusSettingsAction({ focus_target: focusTarget, distraction_budget: distractionBudget });
      if (!res.ok) { setError(res.error || "Could not save focus settings."); return; }
      say(res.message || "Focus settings saved.");
    });
  }

  async function exportData() {
    setError(null);
    const res = await exportDataAction();
    if (!res.ok) { setError(res.error || "Could not export your data."); return; }
    const blob = new Blob([res.data!.json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = res.data!.filename;
    a.click();
    URL.revokeObjectURL(url);
    say("Your data export has been downloaded.");
  }

  async function changePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (passwordForm.next !== passwordForm.confirm) { setError("New passwords do not match."); return; }
    if (passwordForm.next.length < 8 || !/[A-Za-z]/.test(passwordForm.next) || !/[0-9]/.test(passwordForm.next)) {
      setError("New password needs 8+ characters, at least one letter and one number.");
      return;
    }
    const res = await changePasswordAction(passwordForm.current, passwordForm.next);
    if (!res.ok) { setError(res.error || "Could not change the password."); return; }
    setPasswordOpen(false);
    setPasswordForm({ current: "", next: "", confirm: "" });
    say("Password changed. Redirecting to sign in…");
    setTimeout(() => { window.location.href = "/login"; }, 1600);
  }

  async function deleteAccount() {
    setError(null);
    if (deleteConfirm !== "DELETE") { setError("Type DELETE exactly to confirm."); return; }
    setDeleting(true);
    const res = await deleteAccountAction(deletePassword);
    setDeleting(false);
    if (!res.ok) { setError(res.error || "Could not delete the account."); return; }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="chip"><UserRound className="h-3 w-3" /> Settings</span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Your account, your rules.</h1>
          <p className="mt-1 text-sm text-muted">Profile, study rhythm, appearance, AI connection and data controls.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="chip !px-2 !text-[10px]">Member since {fmtDate(user.created_at, { month: "short", year: "numeric" })}</span>
          <form action={logoutAction}><button type="submit" className="btn-ghost btn-sm"><LogOut className="h-3.5 w-3.5" /> Sign out</button></form>
        </div>
      </header>

      {error ? <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-200"><AlertCircle className="h-4 w-4" /> {error}<button onClick={() => setError(null)} className="ml-auto" aria-label="Dismiss"><X className="h-3.5 w-3.5" /></button></div> : null}
      {notice ? <p className="animate-pop rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-3 py-2 text-xs font-medium text-emerald-200">{notice}</p> : null}
      {state.error ? <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-200">{state.error}</p> : null}
      {state.ok ? <p className="rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-3 text-xs text-emerald-200">Profile saved. Your planner and tutor context will use the new details.</p> : null}

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <div className="space-y-4">
          <section className="card p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-violet-500/15 text-violet-300"><UserRound className="h-4 w-4" /></span><h2 className="text-sm font-bold">Profile & study context</h2></div>
              <span className="text-[10px] text-muted">{user.email}</span>
            </div>
            <form action={formAction} className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div><label className="label" htmlFor="s-age">Age</label><input id="s-age" name="age" type="number" min={10} max={80} defaultValue={profile.age ?? 16} required className="input" />{state.fieldErrors?.age ? <p className="mt-1 text-[10px] text-rose-300">{state.fieldErrors.age}</p> : null}</div>
                <div><label className="label" htmlFor="s-grade">Grade / year</label><input id="s-grade" name="grade" defaultValue={profile.grade ?? ""} required className="input" placeholder="Class 10 / Year 12" />{state.fieldErrors?.grade ? <p className="mt-1 text-[10px] text-rose-300">{state.fieldErrors.grade}</p> : null}</div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><label className="label" htmlFor="s-institution">School / college</label><input id="s-institution" name="institution" defaultValue={profile.institution ?? ""} className="input" placeholder="Optional" /></div>
                <div><label className="label" htmlFor="s-board">Board / curriculum</label><select id="s-board" name="board" defaultValue={profile.board ?? BOARDS[0]} className="input">{BOARDS.map((b) => <option key={b}>{b}</option>)}</select></div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><label className="label" htmlFor="s-language">Preferred language</label><select id="s-language" name="language" defaultValue={profile.language} className="input">{LANGUAGES.map((l) => <option key={l}>{l}</option>)}</select></div>
                <div><label className="label" htmlFor="s-hours">Study hours / day</label><input id="s-hours" name="study_hours" type="number" min={0.5} max={12} step={0.5} defaultValue={profile.study_hours} className="input" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div><label className="label" htmlFor="s-wake">Wake</label><input id="s-wake" name="wake_time" type="time" defaultValue={profile.wake_time} className="input" /></div>
                <div><label className="label" htmlFor="s-sleep">Sleep</label><input id="s-sleep" name="sleep_time" type="time" defaultValue={profile.sleep_time} className="input" />{state.fieldErrors?.sleep_time ? <p className="mt-1 text-[10px] text-rose-300">{state.fieldErrors.sleep_time}</p> : null}</div>
                <div><label className="label" htmlFor="s-school-start">School start</label><input id="s-school-start" name="school_start" type="time" defaultValue={profile.school_start} className="input" /></div>
                <div><label className="label" htmlFor="s-school-end">School end</label><input id="s-school-end" name="school_end" type="time" defaultValue={profile.school_end} className="input" /></div>
              </div>
              <div><label className="label" htmlFor="s-screen">Daily screen time (hours)</label><input id="s-screen" name="screen_time" type="number" min={0} max={24} step={0.5} defaultValue={profile.screen_time} className="input" /></div>

              <div>
                <p className="label">Subjects</p>
                <div className="flex flex-wrap gap-1.5">
                  {subjectChoices.map((s) => (
                    <button key={s} type="button" onClick={() => toggleSubject(s)} className={cn("rounded-full border px-2.5 py-1 text-[10px] font-semibold", selectedSubjects.includes(s) ? "border-violet-400/60 bg-violet-500/20 text-violet-100" : "border-line/60 text-muted hover:text-ink")}>{s}</button>
                  ))}
                </div>
                {selectedSubjects.map((s) => <input key={s} type="hidden" name="subjects" value={s} />)}
                {state.fieldErrors?.subjects ? <p className="mt-1 text-[10px] text-rose-300">{state.fieldErrors.subjects}</p> : null}
              </div>

              <div>
                <p className="label">Weak subjects <span className="normal-case text-muted">(used for planning)</span></p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedSubjects.length === 0 ? <p className="text-[10px] text-muted">Pick subjects first.</p> : selectedSubjects.map((s) => (
                    <button key={s} type="button" onClick={() => setWeakSubjects((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s])} className={cn("rounded-full border px-2.5 py-1 text-[10px] font-semibold", weakSubjects.includes(s) ? "border-amber-400/50 bg-amber-400/15 text-amber-100" : "border-line/60 text-muted hover:text-ink")}>{s}</button>
                  ))}
                </div>
                {weakSubjects.map((s) => <input key={s} type="hidden" name="weak_subjects" value={s} />)}
              </div>

              <div><label className="label" htmlFor="s-chapters">Weak chapters / topics</label><input id="s-chapters" name="weak_chapters" defaultValue={profile.weak_chapters} className="input" placeholder="e.g. Thermodynamics, integration by parts" /></div>
              <div><label className="label" htmlFor="s-goals">Goals</label><textarea id="s-goals" name="goals" rows={3} defaultValue={profile.goals} className="input" placeholder="What does a good term look like?" /></div>

              <button type="submit" disabled={savingProfile} className="btn-primary w-full">{savingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save profile</button>
            </form>
          </section>

          <section className="card p-5">
            <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-amber-500/15 text-amber-300"><Target className="h-4 w-4" /></span><h2 className="text-sm font-bold">Focus defaults</h2></div>
            <p className="mt-1 text-[11px] text-muted">Used by Focus Guardian for the daily target and urge budget. You can always override a session.</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div><label className="label" htmlFor="s-focus">Daily focus target (min)</label><input id="s-focus" type="number" min={15} max={480} value={focusTarget} onChange={(e) => setFocusTarget(Number(e.target.value))} className="input" /></div>
              <div><label className="label" htmlFor="s-budget">Distraction budget (min)</label><input id="s-budget" type="number" min={0} max={1440} value={distractionBudget} onChange={(e) => setDistractionBudget(Number(e.target.value))} className="input" /></div>
            </div>
            <button onClick={saveFocus} disabled={pending} className="btn-ghost btn-sm mt-3">{pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save focus settings</button>
          </section>
        </div>

        <div className="space-y-4">
          <section className="card p-5">
            <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-blue-500/15 text-blue-300"><Palette className="h-4 w-4" /></span><h2 className="text-sm font-bold">Appearance</h2></div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button onClick={() => applyTheme("dark")} className={cn("rounded-xl border p-3 text-left", theme === "dark" ? "border-violet-400/60 bg-violet-500/15" : "border-line/60 bg-white/[0.02]")}><Moon className="h-4 w-4 text-violet-300" /><span className="mt-1 block text-xs font-semibold">Dark</span><span className="block text-[9px] text-muted">Default universe</span></button>
              <button onClick={() => applyTheme("light")} className={cn("rounded-xl border p-3 text-left", theme === "light" ? "border-violet-400/60 bg-violet-500/15" : "border-line/60 bg-white/[0.02]")}><Sun className="h-4 w-4 text-amber-300" /><span className="mt-1 block text-xs font-semibold">Light</span><span className="block text-[9px] text-muted">Daylight mode</span></button>
            </div>
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-violet-500/15 text-violet-300"><Brain className="h-4 w-4" /></span><h2 className="text-sm font-bold">AI connection</h2></div>
              {ai.configured ? <span className="chip !border-emerald-400/30 !bg-emerald-400/10 !px-2 !text-[9px] !text-emerald-200">Live</span> : <span className="chip !border-amber-400/30 !bg-amber-400/10 !px-2 !text-[9px] !text-amber-200">Not configured</span>}
            </div>
            <div className="mt-3 space-y-1.5 text-[11px]">
              <div className="flex justify-between"><span className="text-muted">Provider</span><span className="font-semibold">{ai.provider ?? "None"}</span></div>
              <div className="flex justify-between"><span className="text-muted">Model</span><span className="max-w-[60%] truncate font-semibold">{ai.model ?? "—"}</span></div>
              <div className="flex justify-between"><span className="text-muted">Today's usage</span><span className="font-semibold">{aiUsed} / {ai.limit}</span></div>
            </div>
            {!ai.configured ? (
              <div className="mt-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3">
                <p className="text-[10px] font-semibold text-amber-200">Enable live AI in the server .env</p>
                <pre className="mt-1.5 overflow-x-auto rounded-lg bg-black/30 p-2 text-[9px] leading-relaxed text-muted">{"OPENAI_API_KEY=sk-...\n# or GEMINI_API_KEY=..., OPENROUTER_API_KEY=..., GROQ_API_KEY=...\nAI_PROVIDER=openai"}</pre>
                <p className="mt-1.5 text-[9px] text-muted">Keys are read server-side only and never sent to the browser. Restart the dev server after editing .env.</p>
              </div>
            ) : (
              <p className="mt-3 text-[10px] text-muted">AI requests are processed server-side. Daily limits protect cost. Missing keys never produce fabricated answers.</p>
            )}
            <Link href="/tutor" className="btn-ghost btn-sm mt-3 w-full"><Sparkles className="h-3.5 w-3.5" /> Open AI Tutor</Link>
          </section>

          <section className="card p-5">
            <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-500/15 text-emerald-300"><Database className="h-4 w-4" /></span><h2 className="text-sm font-bold">Your data</h2></div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              {[
                { label: "Tasks", value: counts.tasks },
                { label: "Notes", value: counts.notes },
                { label: "Focus", value: counts.focus },
                { label: "Quizzes", value: counts.quizzes },
                { label: "Uploads", value: counts.materials },
                { label: "Badges", value: counts.achievements },
              ].map((s) => (
                <div key={s.label} className="rounded-lg border border-line/50 bg-white/[0.03] p-2"><p className="text-sm font-bold">{s.value}</p><p className="text-[9px] text-muted">{s.label}</p></div>
              ))}
            </div>
            <button onClick={exportData} className="btn-ghost btn-sm mt-3 w-full"><Download className="h-3.5 w-3.5" /> Export everything as JSON</button>
            <p className="mt-2 flex items-start gap-1 text-[9px] leading-relaxed text-muted"><ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400" /> Data is stored in your local STUDYVERSE SQLite database. No third-party analytics are attached to this build.</p>
          </section>

          <section className="card p-5">
            <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-rose-500/15 text-rose-300"><KeyRound className="h-4 w-4" /></span><h2 className="text-sm font-bold">Security</h2></div>
            <button onClick={() => setPasswordOpen(true)} className="btn-ghost btn-sm mt-3 w-full"><KeyRound className="h-3.5 w-3.5" /> Change password</button>
            <div className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/5 p-3">
              <p className="text-[11px] font-bold text-rose-200">Danger zone</p>
              <p className="mt-1 text-[10px] leading-relaxed text-muted">Deleting your account permanently removes your profile, notes, uploads, sessions and progress. There is no recovery.</p>
              <button onClick={() => setDeleteOpen(true)} className="btn-danger btn-sm mt-2 w-full"><Trash2 className="h-3.5 w-3.5" /> Delete my account</button>
            </div>
          </section>

          <section className="rounded-2xl border border-line/60 bg-white/[0.025] p-4">
            <p className="flex items-center gap-2 text-xs font-bold"><Cloud className="h-4 w-4 text-violet-300" /> A calmer setup</p>
            <p className="mt-1 text-[10px] leading-relaxed text-muted">You do not need every feature on day one. Start with the planner, one focus session and a formula review. Add the rest when they help.</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Link href="/planner" className="chip !px-2 !py-0.5 !text-[9px]"><Target className="h-3 w-3" /> Planner</Link>
              <Link href="/focus" className="chip !px-2 !py-0.5 !text-[9px]"><Zap className="h-3 w-3" /> Focus</Link>
              <Link href="/upgrade" className="chip !px-2 !py-0.5 !text-[9px]"><Wallet className="h-3 w-3" /> Life Upgrade</Link>
            </div>
          </section>
        </div>
      </div>

      <Modal open={passwordOpen} onClose={() => setPasswordOpen(false)} title="Change password" description="You will be signed out of every device after this.">
        <form onSubmit={changePassword} className="space-y-3">
          <div><label className="label" htmlFor="pw-current">Current password</label><input id="pw-current" type="password" required value={passwordForm.current} onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })} className="input" autoComplete="current-password" /></div>
          <div><label className="label" htmlFor="pw-next">New password</label><input id="pw-next" type="password" required minLength={8} value={passwordForm.next} onChange={(e) => setPasswordForm({ ...passwordForm, next: e.target.value })} className="input" autoComplete="new-password" /><p className="mt-1 text-[10px] text-muted">8+ characters, at least one letter and one number.</p></div>
          <div><label className="label" htmlFor="pw-confirm">Confirm new password</label><input id="pw-confirm" type="password" required value={passwordForm.confirm} onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })} className="input" autoComplete="new-password" /></div>
          <button type="submit" className="btn-primary w-full"><Save className="h-4 w-4" /> Update password</button>
        </form>
      </Modal>

      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete account permanently" description="This removes everything and cannot be undone.">
        <div className="space-y-3">
          <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-[11px] leading-relaxed text-rose-100">
            Your profile, tasks, notes, formula progress, quiz history, focus sessions, habits, budget entries, uploads and achievements will be deleted.
          </div>
          <div>
            <label className="label" htmlFor="del-password">Confirm your password</label>
            <div className="relative">
              <input id="del-password" type={showPassword ? "text" : "password"} value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} className="input pr-10" autoComplete="current-password" />
              <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
            </div>
          </div>
          <div><label className="label" htmlFor="del-confirm">Type DELETE to confirm</label><input id="del-confirm" value={deleteConfirm} onChange={(e) => setDeleteConfirm(e.target.value)} className="input" placeholder="DELETE" /></div>
          <button onClick={deleteAccount} disabled={deleting || deleteConfirm !== "DELETE" || !deletePassword} className="btn-danger w-full">{deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Delete forever</button>
        </div>
      </Modal>
    </div>
  );
}
