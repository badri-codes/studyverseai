"use client";

import { useState, useTransition } from "react";
import {
  AlertCircle, ArrowLeft, ArrowRight, BookOpen, Check, Clock3, GraduationCap, Loader2, Plus, Sparkles, Trash2, UserRound, X,
} from "lucide-react";
import { saveProfileAction } from "@/app/actions/auth";
import { BOARDS, LANGUAGES, SUBJECT_PRESETS } from "@/lib/content";
import { cn } from "@/components/ui/Primitives";

const STEPS = [
  { key: "you", title: "About you", icon: UserRound, blurb: "So the experience fits your stage, board and language." },
  { key: "subjects", title: "Your syllabus", icon: BookOpen, blurb: "Pick your subjects and be honest about the tricky ones." },
  { key: "rhythm", title: "Your rhythm", icon: Clock3, blurb: "School, sleep and energy shape a plan you can keep." },
  { key: "exams", title: "Exams & finish", icon: GraduationCap, blurb: "Optional dates help the planner prioritise." },
];

const GRADES = ["Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12", "Year 1 (University)", "Year 2", "Year 3", "Year 4", "Other"];

export function OnboardingWizard({ name, initialLanguage }: { name: string; initialLanguage: string }) {
  const [step, setStep] = useState(0);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [weak, setWeak] = useState<string[]>([]);
  const [custom, setCustom] = useState("");
  const [hours, setHours] = useState(3);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function toggleSubject(s: string) {
    setSubjects((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
    setWeak((prev) => prev.filter((x) => x !== s));
  }

  function addCustom() {
    const s = custom.trim();
    if (!s || subjects.includes(s)) return;
    setSubjects((prev) => [...prev, s]);
    setCustom("");
  }

  function validateStep(form: HTMLFormElement): string | null {
    const fd = new FormData(form);
    if (step === 0) {
      const age = Number(fd.get("age"));
      if (!age || age < 10 || age > 80) return "Enter an age between 10 and 80.";
      if (!String(fd.get("grade") || "").trim()) return "Choose your class or year.";
    }
    if (step === 1) {
      if (subjects.length === 0) return "Pick at least one subject.";
      if (!String(fd.get("goals") || "").trim()) return "Write one academic goal — even a small one.";
    }
    if (step === 2) {
      const wake = String(fd.get("wake_time"));
      const sleep = String(fd.get("sleep_time"));
      if (wake >= sleep) return "Sleep time needs to be after your wake-up time.";
      if (!hours || hours < 0.5) return "Choose at least 30 minutes of daily study.";
    }
    return null;
  }

  function handleNext(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const problem = validateStep(form);
    if (problem) { setError(problem); return; }
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const fd = new FormData(form);
    if (subjects.length === 0) { setError("Pick at least one subject."); return; }
    startTransition(async () => {
      const res = await saveProfileAction({}, fd);
      if (res?.error) {
        setError(res.error);
        if (res.fieldErrors) {
          const first = Object.values(res.fieldErrors)[0];
          if (first) setError(first);
        }
      }
    });
  }

  const Icon = STEPS[step].icon;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 via-indigo-500 to-blue-500 shadow-glow"><Sparkles className="h-5 w-5 text-white" /></span>
          <span className="text-sm font-extrabold tracking-tight">STUDYVERSE <span className="gradient-text">AI</span></span>
        </div>
        <span className="text-xs text-muted">Step {step + 1} of {STEPS.length}</span>
      </div>

      <div className="mb-6 grid grid-cols-4 gap-1.5">
        {STEPS.map((s, i) => (
          <div key={s.key} className="space-y-1.5">
            <div className={cn("h-1.5 rounded-full transition-colors", i <= step ? "bg-gradient-to-r from-violet-400 to-blue-400" : "bg-white/10")} />
            <p className={cn("hidden text-[10px] font-semibold sm:block", i === step ? "text-ink" : "text-muted")}>{s.title}</p>
          </div>
        ))}
      </div>

      <form onSubmit={handleNext} className="card p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-violet-500/15 text-violet-300"><Icon className="h-5 w-5" /></span>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">{step === 0 ? `Welcome, ${name.split(" ")[0]}.` : STEPS[step].title}</h1>
            <p className="mt-1 text-sm text-muted">{STEPS[step].blurb}</p>
          </div>
        </div>

        {error ? (
          <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </div>
        ) : null}

        <div className={step === 0 ? "mt-6 block space-y-4" : "hidden"}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="age" className="label">Age</label>
              <input id="age" name="age" type="number" min={10} max={80} defaultValue={16} className="input" />
              <p className="mt-1 text-[11px] text-muted">Used only to keep content age-appropriate.</p>
            </div>
            <div>
              <label htmlFor="grade" className="label">Class / year</label>
              <select id="grade" name="grade" className="input" defaultValue="Class 10">
                {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="institution" className="label">School / college <span className="normal-case text-muted/60">(optional)</span></label>
              <input id="institution" name="institution" className="input" placeholder="e.g. Delhi Public School" />
            </div>
            <div>
              <label htmlFor="board" className="label">Board / university</label>
              <select id="board" name="board" className="input" defaultValue="CBSE">
                {BOARDS.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="language" className="label">Preferred language</label>
            <select id="language" name="language" className="input" defaultValue={initialLanguage || "English"}>
              {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            <p className="mt-1 text-[11px] text-muted">Sage will reply in this language when it makes sense.</p>
          </div>
        </div>

        <div className={step === 1 ? "mt-6 block space-y-5" : "hidden"}>
          <div>
            <p className="label">Your subjects</p>
            <div className="flex flex-wrap gap-2">
              {SUBJECT_PRESETS.map((s) => {
                const on = subjects.includes(s);
                return (
                  <button key={s} type="button" onClick={() => toggleSubject(s)} aria-pressed={on}
                    className={cn("rounded-full border px-3 py-1.5 text-xs font-medium transition-all", on ? "border-violet-400/60 bg-violet-500/20 text-violet-100" : "border-line/60 bg-white/[0.03] text-muted hover:border-violet-400/40 hover:text-ink")}>
                    {on ? <Check className="mr-1 inline h-3 w-3" /> : null}{s}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex gap-2">
              <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Add a subject not listed…" className="input flex-1" aria-label="Custom subject" />
              <button type="button" onClick={addCustom} className="btn-ghost !px-3"><Plus className="h-4 w-4" /> Add</button>
            </div>
            {subjects.map((s) => <input key={s} type="hidden" name="subjects" value={s} />)}
          </div>

          {subjects.length > 0 ? (
            <div>
              <p className="label">Which feel difficult right now? <span className="normal-case text-muted/60">(optional)</span></p>
              <div className="flex flex-wrap gap-2">
                {subjects.map((s) => {
                  const on = weak.includes(s);
                  return (
                    <button key={s} type="button" aria-pressed={on}
                      onClick={() => setWeak((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))}
                      className={cn("rounded-full border px-3 py-1.5 text-xs font-medium", on ? "border-amber-400/50 bg-amber-400/15 text-amber-100" : "border-line/60 bg-white/[0.03] text-muted hover:text-ink")}>
                      {s}
                    </button>
                  );
                })}
              </div>
              {weak.map((s) => <input key={s} type="hidden" name="weak_subjects" value={s} />)}
            </div>
          ) : null}

          <div>
            <label htmlFor="weak_chapters" className="label">Difficult chapters or topics <span className="normal-case text-muted/60">(optional)</span></label>
            <input id="weak_chapters" name="weak_chapters" className="input" placeholder="e.g. Ray Optics, Integration, Mole Concept" />
          </div>
          <div>
            <label htmlFor="goals" className="label">One academic goal for this term</label>
            <textarea id="goals" name="goals" className="input" placeholder="e.g. Finish Physics syllabus 2 weeks before exams and improve from 72% to 85%." />
          </div>
        </div>

        <div className={step === 2 ? "mt-6 block space-y-4" : "hidden"}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="wake_time" className="label">Wake up</label>
              <input id="wake_time" name="wake_time" type="time" defaultValue="07:00" className="input" />
            </div>
            <div>
              <label htmlFor="sleep_time" className="label">Lights out</label>
              <input id="sleep_time" name="sleep_time" type="time" defaultValue="23:00" className="input" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="school_start" className="label">School starts</label>
              <input id="school_start" name="school_start" type="time" defaultValue="08:30" className="input" />
            </div>
            <div>
              <label htmlFor="school_end" className="label">School ends</label>
              <input id="school_end" name="school_end" type="time" defaultValue="14:30" className="input" />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="study_hours" className="label mb-0">Daily study hours</label>
              <span className="text-sm font-bold text-violet-300">{hours}h / day</span>
            </div>
            <input id="study_hours" name="study_hours" type="range" min={0.5} max={10} step={0.5} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="mt-3 w-full accent-violet-500" />
            <p className="mt-1 text-[11px] text-muted">Be realistic. A plan you can keep beats an ambitious plan you abandon.</p>
          </div>
          <div>
            <label htmlFor="screen_time" className="label">Current daily screen time (non-study)</label>
            <div className="flex items-center gap-3">
              <input id="screen_time" name="screen_time" type="number" min={0} max={24} step={0.5} defaultValue={4} className="input max-w-[120px]" />
              <span className="text-xs text-muted">hours — we'll use this for gentle focus challenges, never judgment.</span>
            </div>
          </div>
          <div className="rounded-xl border border-line/60 bg-white/[0.02] p-3 text-[11px] leading-relaxed text-muted">
            STUDYVERSE does not block apps by itself. Focus sessions and screen-time goals work inside this web app; Android Digital Wellbeing guidance is provided for device-level limits.
          </div>
        </div>

        <div className={step === 3 ? "mt-6 block space-y-4" : "hidden"}>
          <div>
            <p className="label">Upcoming exams <span className="normal-case text-muted/60">(optional, up to 3)</span></p>
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="grid gap-2 rounded-xl border border-line/50 bg-white/[0.02] p-3 sm:grid-cols-[1fr_1.2fr_auto]">
                  <select name="exam_subject" className="input" defaultValue="" aria-label={`Exam ${i + 1} subject`}>
                    <option value="">Subject…</option>
                    {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <input name="exam_title" className="input" placeholder="Exam name (e.g. Mid-term)" aria-label={`Exam ${i + 1} name`} />
                  <input name="exam_date" type="date" className="input" aria-label={`Exam ${i + 1} date`} />
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/10 to-transparent p-4">
            <p className="text-sm font-bold">Ready to build your universe?</p>
            <p className="mt-1 text-xs text-muted">You can change every detail later in Settings. Nothing is shared with other students.</p>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-muted">
              <span className="chip !text-[10px]">{subjects.length} subjects</span>
              <span className="chip !text-[10px]">{hours}h daily</span>
              <span className="chip !text-[10px]">{weak.length} weak areas</span>
            </div>
          </div>
        </div>

        <div className="mt-7 flex items-center justify-between gap-3">
          <button type="button" onClick={() => { setStep(Math.max(0, step - 1)); setError(null); }} disabled={step === 0 || pending} className="btn-ghost">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <button type="submit" disabled={pending} className="btn-primary min-w-[150px]">
            {pending ? <><Loader2 className="h-4 w-4 animate-spin" /> Building…</> : step === STEPS.length - 1 ? <>Enter my universe <Sparkles className="h-4 w-4" /></> : <>Continue <ArrowRight className="h-4 w-4" /></>}
          </button>
        </div>
      </form>
      <p className="mt-4 text-center text-[11px] text-muted">Your answers personalise your planner, tutor and nudges. You can export or delete your data anytime.</p>
    </div>
  );
}
