"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertCircle, ArrowRight, BarChart3, BookOpenCheck, CalendarClock, Check, ChevronDown, Clock3,
  GraduationCap, ListChecks, Loader2, Play, Plus, RotateCcw, Target, Timer, Trophy, TrendingDown, X,
} from "lucide-react";
import { addExamAction, deleteExamAction, saveQuizResultAction, toggleSyllabusItemAction } from "@/app/actions/study";
import type { Exam, QuizAttempt } from "@/lib/types";
import { cn, EmptyState, ProgressRing } from "@/components/ui/Primitives";
import { Modal } from "@/components/ui/Modal";
import { daysUntil, fmtDate, relDay, toDateInput } from "@/lib/format";

export type ExamQuestion = {
  id: string;
  subject: string;
  topic: string;
  difficulty: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
};

type SyllabusItem = { text: string; done: boolean };

function parseSyllabus(raw: string): SyllabusItem[] {
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .map((item) => {
        if (typeof item === "string") return { text: item, done: false };
        const obj = item as { text?: unknown; done?: unknown };
        return { text: String(obj?.text || ""), done: Boolean(obj?.done) };
      })
      .filter((item) => item.text.trim().length > 0);
  } catch {
    return [];
  }
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function fmtClock(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

type DetailRow = { prompt: string; chosen: number; correct: number };

function parseDetails(raw: string): DetailRow[] {
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter((d): d is DetailRow =>
      d && typeof d.prompt === "string" && typeof d.chosen === "number" && typeof d.correct === "number",
    );
  } catch {
    return [];
  }
}

export function ExamCentre({
  exams: initialExams,
  subjects,
  questions,
  attempts,
  grade,
}: {
  exams: Exam[];
  subjects: string[];
  questions: ExamQuestion[];
  attempts: QuizAttempt[];
  grade: string;
}) {
  const [exams, setExams] = useState(initialExams);
  const [addOpen, setAddOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(initialExams[0]?.id ?? null);
  const [subject, setSubject] = useState("All");
  const [count, setCount] = useState(5);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const today = toDateInput();
  const upcoming = exams.filter((e) => e.date >= today);
  const past = exams.filter((e) => e.date < today);
  const nearest = upcoming[0];

  const subjectOptions = useMemo(() => {
    const set = new Set<string>();
    for (const s of subjects) set.add(s);
    for (const q of questions) set.add(q.subject);
    for (const e of exams) if (e.subject) set.add(e.subject);
    return ["All", ...Array.from(set)];
  }, [subjects, questions, exams]);

  const available = useMemo(
    () => (subject === "All" ? questions : questions.filter((q) => q.subject === subject)),
    [questions, subject],
  );

  const topicByPrompt = useMemo(() => {
    const map = new Map<string, string>();
    for (const q of questions) map.set(q.prompt, q.topic);
    return map;
  }, [questions]);

  const weakTopics = useMemo(() => {
    const map = new Map<string, { wrong: number; total: number }>();
    for (const a of attempts) {
      for (const d of parseDetails(a.details)) {
        const topic = topicByPrompt.get(d.prompt);
        if (!topic) continue;
        const row = map.get(topic) || { wrong: 0, total: 0 };
        row.total += 1;
        if (d.chosen !== d.correct) row.wrong += 1;
        map.set(topic, row);
      }
    }
    return Array.from(map.entries())
      .filter(([, v]) => v.wrong > 0)
      .sort((a, b) => b[1].wrong / Math.max(1, b[1].total) - a[1].wrong / Math.max(1, a[1].total))
      .slice(0, 6);
  }, [attempts, topicByPrompt]);

  const examAttempts = attempts.filter((a) => a.kind === "exam");
  const accuracy = examAttempts.length
    ? Math.round((examAttempts.reduce((s, a) => s + (a.total ? a.score / a.total : 0), 0) / examAttempts.length) * 100)
    : 0;
  const syllabusTotal = exams.reduce((s, e) => s + parseSyllabus(e.syllabus).length, 0);
  const syllabusDone = exams.reduce((s, e) => s + parseSyllabus(e.syllabus).filter((i) => i.done).length, 0);

  function toggleItem(exam: Exam, index: number) {
    setExams((prev) =>
      prev.map((e) => {
        if (e.id !== exam.id) return e;
        const items = parseSyllabus(e.syllabus);
        if (!items[index]) return e;
        items[index].done = !items[index].done;
        return { ...e, syllabus: JSON.stringify(items) };
      }),
    );
    startTransition(async () => {
      const res = await toggleSyllabusItemAction(exam.id, index);
      if (!res.ok) setError(res.error || "Could not update the syllabus.");
      else if (res.data) {
        setExams((prev) =>
          prev.map((e) => {
            if (e.id !== exam.id) return e;
            const items = parseSyllabus(e.syllabus);
            if (items[index]) items[index].done = res.data!.done;
            return { ...e, syllabus: JSON.stringify(items) };
          }),
        );
      }
    });
  }

  function removeExam(exam: Exam) {
    if (!confirm(`Delete “${exam.title}”? Its syllabus checklist will be removed too.`)) return;
    setExams((prev) => prev.filter((e) => e.id !== exam.id));
    startTransition(async () => {
      const res = await deleteExamAction(exam.id);
      if (!res.ok) { setError(res.error || "Could not delete the exam."); setExams(initialExams); }
    });
  }

  async function submitExam(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await addExamAction({
      title: String(fd.get("title") || ""),
      subject: String(fd.get("subject") || ""),
      date: String(fd.get("date") || ""),
      syllabus: String(fd.get("syllabus") || ""),
    });
    if (!res.ok) { setError(res.error || "Could not add the exam."); return; }
    setAddOpen(false);
    window.location.reload();
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="chip"><GraduationCap className="h-3 w-3" /> Exam Centre</span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Plan backwards from the date.</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Countdowns, syllabus checklists and timed practice for {grade}. Practice questions come from the built-in bank and are
            <strong className="text-ink"> never predicted exam questions</strong>.
          </p>
        </div>
        <button onClick={() => setAddOpen(true)} className="btn-primary"><Plus className="h-4 w-4" /> Add exam</button>
      </header>

      {error ? (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4" /> {error}
          <button onClick={() => setError(null)} className="ml-auto" aria-label="Dismiss"><X className="h-3.5 w-3.5" /></button>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Upcoming exams", value: upcoming.length, hint: past.length ? `${past.length} past` : "Nothing past yet", icon: CalendarClock, accent: "text-violet-300" },
          { label: "Nearest exam", value: nearest ? `${Math.max(0, daysUntil(nearest.date))}d` : "—", hint: nearest ? nearest.title : "Add a date", icon: Timer, accent: "text-amber-300" },
          { label: "Syllabus checked", value: `${syllabusDone}/${syllabusTotal}`, hint: syllabusTotal ? `${Math.round((syllabusDone / syllabusTotal) * 100)}% complete` : "Add topics to track", icon: ListChecks, accent: "text-emerald-300" },
          { label: "Practice accuracy", value: `${accuracy}%`, hint: `${examAttempts.length} timed set${examAttempts.length === 1 ? "" : "s"}`, icon: Target, accent: "text-blue-300" },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card p-3.5">
              <div className="flex items-center justify-between gap-2"><span className="label-text">{stat.label}</span><Icon className={cn("h-4 w-4", stat.accent)} /></div>
              <p className="mt-1 text-xl font-extrabold">{stat.value}</p>
              <p className="truncate text-[10px] text-muted">{stat.hint}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <section className="space-y-3">
          {exams.length === 0 ? (
            <div className="card p-5">
              <EmptyState
                icon={<GraduationCap className="h-5 w-5" />}
                title="No exams on the calendar"
                description="Add your next test or board exam. The planner will start prioritising it automatically."
                action={<button onClick={() => setAddOpen(true)} className="btn-primary btn-sm">Add your first exam</button>}
              />
            </div>
          ) : (
            <>
              {upcoming.length > 0 ? (
                <div className="card overflow-hidden">
                  <div className="flex items-center justify-between border-b border-line/50 px-4 py-3">
                    <div>
                      <h2 className="text-sm font-bold">Upcoming</h2>
                      <p className="text-[11px] text-muted">Tick syllabus topics as you revise them.</p>
                    </div>
                    <span className="chip !px-2 !text-[10px]">{upcoming.length} planned</span>
                  </div>
                  <div className="divide-y divide-line/40">
                    {upcoming.map((exam) => {
                      const items = parseSyllabus(exam.syllabus);
                      const done = items.filter((i) => i.done).length;
                      const pct = items.length ? Math.round((done / items.length) * 100) : 0;
                      const days = daysUntil(exam.date);
                      const open = expanded === exam.id;
                      return (
                        <div key={exam.id} className="p-4">
                          <div className="flex items-start gap-3">
                            <div className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-center", days <= 3 ? "bg-rose-500/15 text-rose-200" : days <= 10 ? "bg-amber-500/15 text-amber-200" : "bg-violet-500/15 text-violet-200")}>
                              <span className="text-lg font-extrabold leading-none">{Math.max(0, days)}</span>
                              <span className="text-[8px] uppercase tracking-wider">days</span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="truncate text-sm font-bold">{exam.title}</h3>
                                <span className="chip !px-2 !py-0.5 !text-[9px]">{exam.subject}</span>
                              </div>
                              <p className="mt-0.5 text-[11px] text-muted">{fmtDate(exam.date, { weekday: "short", day: "numeric", month: "long" })} · {relDay(exam.date)}</p>
                              <div className="mt-2 flex items-center gap-2">
                                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-cyan-300" style={{ width: `${pct}%` }} /></div>
                                <span className="shrink-0 text-[10px] font-semibold text-muted">{items.length ? `${done}/${items.length}` : "No syllabus"}</span>
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                              {items.length ? (
                                <button onClick={() => setExpanded(open ? null : exam.id)} className="rounded-lg p-1.5 text-muted hover:bg-white/10 hover:text-ink" aria-label={open ? "Hide syllabus" : "Show syllabus"}>
                                  <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
                                </button>
                              ) : null}
                              <button onClick={() => removeExam(exam)} className="rounded-lg p-1.5 text-muted hover:bg-rose-500/10 hover:text-rose-300" aria-label={`Delete ${exam.title}`}><X className="h-4 w-4" /></button>
                            </div>
                          </div>

                          {open ? (
                            <div className="mt-3 rounded-xl border border-line/50 bg-white/[0.02] p-3">
                              {items.length === 0 ? (
                                <p className="text-[11px] text-muted">No syllabus topics yet. Delete and re-add the exam with topics to build a checklist.</p>
                              ) : (
                                <ul className="space-y-1">
                                  {items.map((item, i) => (
                                    <li key={i}>
                                      <button onClick={() => toggleItem(exam, i)} className="flex w-full items-start gap-2 rounded-lg px-1.5 py-1 text-left hover:bg-white/[0.04]">
                                        <span className={cn("mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border", item.done ? "border-emerald-400 bg-emerald-400 text-white" : "border-line/70")}>{item.done ? <Check className="h-2.5 w-2.5" /> : null}</span>
                                        <span className={cn("text-[11px] leading-snug", item.done ? "text-muted line-through" : "text-ink/90")}>{item.text}</span>
                                      </button>
                                    </li>
                                  ))}
                                </ul>
                              )}
                              <Link href={`/planner`} className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-violet-300">
                                Open planner to schedule revision <ArrowRight className="h-3 w-3" />
                              </Link>
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="card p-5">
                  <EmptyState
                    icon={<CalendarClock className="h-5 w-5" />}
                    title="No upcoming exams"
                    description="Everything on your calendar is in the past. Add the next test so countdowns and revision blocks stay useful."
                    action={<button onClick={() => setAddOpen(true)} className="btn-primary btn-sm">Add an exam</button>}
                  />
                </div>
              )}

              {past.length ? (
                <details className="card p-4">
                  <summary className="cursor-pointer text-xs font-semibold text-muted">Past exams ({past.length})</summary>
                  <div className="mt-2 space-y-1.5">
                    {past.map((e) => (
                      <div key={e.id} className="flex items-center justify-between rounded-lg border border-line/40 px-2.5 py-1.5">
                        <span className="min-w-0 truncate text-[11px]">{e.title} <span className="text-muted">· {e.subject} · {fmtDate(e.date, { day: "numeric", month: "short" })}</span></span>
                        <button onClick={() => removeExam(e)} className="text-muted hover:text-rose-300" aria-label={`Delete ${e.title}`}><X className="h-3.5 w-3.5" /></button>
                      </div>
                    ))}
                  </div>
                </details>
              ) : null}
            </>
          )}
        </section>

        <div className="space-y-4">
          <PracticeCard
            subjects={subjectOptions}
            subject={subject}
            setSubject={setSubject}
            count={count}
            setCount={setCount}
            available={available}
          />

          <section className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Weak topics</h2>
              <TrendingDown className="h-4 w-4 text-rose-300" />
            </div>
            <p className="mt-0.5 text-[11px] text-muted">Inferred from questions you have answered in practice sets.</p>
            <div className="mt-3 space-y-2">
              {weakTopics.length === 0 ? (
                <p className="rounded-xl border border-dashed border-line/60 px-3 py-5 text-center text-[11px] text-muted">Finish a timed practice set to see which topics need another pass.</p>
              ) : weakTopics.map(([topic, v]) => (
                <div key={topic} className="rounded-xl border border-line/50 bg-white/[0.02] p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-medium">{topic}</p>
                    <span className="shrink-0 text-[10px] text-rose-300">{v.wrong} missed</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-rose-400 to-orange-400" style={{ width: `${Math.round((v.wrong / Math.max(1, v.total)) * 100)}%` }} /></div>
                </div>
              ))}
            </div>
            {weakTopics.length ? (
              <Link href={`/tutor?q=${encodeURIComponent(`Explain ${weakTopics[0][0]} and give me three practice questions`)}`} className="btn-ghost btn-sm mt-3 w-full">
                <BookOpenCheck className="h-3.5 w-3.5" /> Ask Sage about {weakTopics[0][0]}
              </Link>
            ) : null}
          </section>

          <section className="rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/10 to-transparent p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-violet-200"><BarChart3 className="h-4 w-4" /> What this is not</div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
              These sets are built from {questions.length} open practice questions across {Array.from(new Set(questions.map((q) => q.subject))).length} subjects. They are not leaked papers, not official board questions and cannot guarantee marks. Use them to find weak spots early.
            </p>
          </section>
        </div>
      </div>

      <PracticeRunner
        topicByPrompt={topicByPrompt}
        onError={setError}
      />

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add an exam" description="Topics are optional and become a revision checklist." wide>
        <form onSubmit={submitExam} className="space-y-3">
          <div><label className="label" htmlFor="exam-title">Exam name</label><input id="exam-title" name="title" required className="input" placeholder="e.g. Physics Unit Test 2" /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label" htmlFor="exam-subject">Subject</label><input id="exam-subject" name="subject" required list="exam-subject-list" className="input" placeholder="Physics" /><datalist id="exam-subject-list">{subjectOptions.filter((s) => s !== "All").map((s) => <option key={s} value={s} />)}</datalist></div>
            <div><label className="label" htmlFor="exam-date">Date</label><input id="exam-date" name="date" type="date" required min={today} className="input" /></div>
          </div>
          <div><label className="label" htmlFor="exam-syllabus">Syllabus topics <span className="normal-case text-muted"></span></label><textarea id="exam-syllabus" name="syllabus" rows={6} className="input" placeholder={"One topic per line:\nUnits and measurements\nLaws of motion\nWork, energy and power"} /></div>
          <button type="submit" className="btn-primary w-full"><Plus className="h-4 w-4" /> Save exam</button>
        </form>
      </Modal>
    </div>
  );
}

function PracticeCard({
  subjects, subject, setSubject, count, setCount, available,
}: {
  subjects: string[];
  subject: string;
  setSubject: (s: string) => void;
  count: number;
  setCount: (n: number) => void;
  available: ExamQuestion[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <section className="card p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold">Timed practice set</h2>
          <p className="text-[11px] text-muted">Self-timed, no predictions.</p>
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-500/15 text-violet-300"><Play className="h-4 w-4" /></span>
      </div>

      <div className="mt-3 space-y-2.5">
        <div>
          <label className="label" htmlFor="practice-subject">Subject</label>
          <select id="practice-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="input">
            {subjects.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="practice-count">Questions</label>
          <div className="flex gap-1.5">
            {[3, 5, 8, 10].map((n) => (
              <button key={n} type="button" onClick={() => setCount(n)} className={cn("flex-1 rounded-lg border py-2 text-xs font-semibold", count === n ? "border-violet-400/60 bg-violet-500/20 text-violet-100" : "border-line/60 text-muted hover:text-ink")}>{n}</button>
            ))}
          </div>
        </div>
        <p className="text-[10px] text-muted">{available.length} question{available.length === 1 ? "" : "s"} available in this filter.</p>
        <button
          type="button"
          disabled={available.length < 1}
          onClick={() => setOpen(true)}
          className="btn-primary w-full"
        >
          <Timer className="h-4 w-4" /> Start practice
        </button>
        {available.length === 0 ? <p className="text-[10px] text-amber-200/80">No questions for this subject yet. Pick “All” or another subject.</p> : null}
      </div>
      <PracticeSetup
        open={open}
        onClose={() => setOpen(false)}
        subject={subject}
        count={count}
        available={available}
      />
    </section>
  );
}

const RUNNER_EVENT = "sv:start-practice";

function PracticeSetup({ open, onClose, subject, count, available }: { open: boolean; onClose: () => void; subject: string; count: number; available: ExamQuestion[] }) {
  function start() {
    const set = shuffle(available).slice(0, Math.min(count, available.length));
    window.dispatchEvent(new CustomEvent(RUNNER_EVENT, { detail: { subject, set } }));
    onClose();
  }
  return (
    <Modal open={open} onClose={onClose} title="Ready to practise?" description="Choose how honest you want the timer to be.">
      <div className="space-y-3">
        <div className="rounded-xl border border-line/50 bg-white/[0.02] p-3 text-xs text-muted">
          <p><strong className="text-ink">{Math.min(count, available.length)} questions</strong> · {subject === "All" ? "mixed subjects" : subject}</p>
          <p className="mt-1">The timer runs while the set is open. Answer every question; the result is saved to your analytics.</p>
        </div>
        <button onClick={start} className="btn-primary w-full"><Play className="h-4 w-4" /> Begin now</button>
      </div>
    </Modal>
  );
}

function PracticeRunner({
  topicByPrompt, onError,
}: {
  topicByPrompt: Map<string, string>;
  onError: (msg: string | null) => void;
}) {
  const [set, setSet] = useState<ExamQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [xp, setXp] = useState(0);
  const [achievements, setAchievements] = useState<string[]>([]);
  const [saving, startTransition] = useTransition();
  const savedRef = useRef(false);

  useEffect(() => {
    function onStart(e: Event) {
      const detail = (e as CustomEvent<{ subject: string; set: ExamQuestion[] }>).detail;
      if (!detail?.set?.length) return;
      setSet(detail.set);
      setIndex(0);
      setChoice(null);
      setAnswers([]);
      setFinished(false);
      setElapsed(0);
      setXp(0);
      setAchievements([]);
      setSavingSubject(detail.subject);
      savedRef.current = false;
    }
    window.addEventListener(RUNNER_EVENT, onStart as EventListener);
    return () => window.removeEventListener(RUNNER_EVENT, onStart as EventListener);
  }, []);

  const [savingSubject, setSavingSubject] = useState("Mixed");

  useEffect(() => {
    if (!set || finished) return;
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [set, finished]);

  const current = set?.[index];

  function choose(i: number) {
    if (choice !== null || finished) return;
    setChoice(i);
  }

  function finish(finalAnswers: number[]) {
    if (!set || savedRef.current) return;
    savedRef.current = true;
    setFinished(true);
    const score = set.reduce((acc, q, i) => acc + (finalAnswers[i] === q.answer ? 1 : 0), 0);
    startTransition(async () => {
      const res = await saveQuizResultAction({
        kind: "exam",
        subject: savingSubject === "All" ? "Mixed" : savingSubject,
        total: set.length,
        score,
        duration: elapsed,
        details: set.map((q, i) => ({ prompt: q.prompt.slice(0, 280), chosen: finalAnswers[i] ?? -1, correct: q.answer })),
      });
      if (!res.ok) { onError(res.error || "Could not save the practice result."); return; }
      setXp(res.data?.xp ?? 0);
      setAchievements((res.newAchievements ?? []).map((a) => a.name));
    });
  }

  function next() {
    if (choice === null || !set) return;
    const nextAnswers = [...answers, choice];
    setAnswers(nextAnswers);
    setChoice(null);
    if (index + 1 >= set.length) finish(nextAnswers);
    else setIndex((i) => i + 1);
  }

  function finishEarly() {
    if (!set) return;
    finish(answers);
  }

  if (!set) return null;

  const answeredCount = answers.length;
  const score = answers.reduce((acc, a, i) => acc + (a === set[i]?.answer ? 1 : 0), 0);
  const wrongTopics = set
    .map((q, i) => ({ q, ok: answers[i] === q.answer }))
    .filter((x) => x.ok === false)
    .map((x) => topicByPrompt.get(x.q.prompt) || x.q.topic);
  const uniqueWrong = Array.from(new Set(wrongTopics));

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#050312]/95 px-4 py-6 backdrop-blur-xl">
      <div className="mx-auto max-w-2xl">
        {!finished ? (
          <div className="card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[11px] text-muted">
                <span>Question {index + 1}/{set.length}</span>
                <span className="rounded-full bg-white/5 px-2 py-0.5 font-semibold"><Clock3 className="mr-1 inline h-3 w-3" />{fmtClock(elapsed)}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="chip !px-2 !text-[9px]">{current?.subject}</span>
                <button onClick={() => { if (answers.length >= 1) finishEarly(); else { setSet(null); } }} className="text-[10px] font-semibold text-rose-300">
                  {answers.length >= 1 ? "End & see result" : "Cancel"}
                </button>
              </div>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-cyan-300 transition-all" style={{ width: `${((index + (choice !== null ? 1 : 0)) / set.length) * 100}%` }} /></div>

            <h2 className="mt-5 text-base font-bold leading-snug sm:text-lg">{current?.prompt}</h2>
            <div className="mt-4 grid gap-2">
              {current?.options.map((opt, i) => {
                const state = choice === null ? "idle" : i === current.answer ? "correct" : i === choice ? "wrong" : "dim";
                return (
                  <button
                    key={i}
                    onClick={() => choose(i)}
                    disabled={choice !== null}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm transition-all",
                      state === "idle" && "border-line/60 bg-white/[0.02] hover:border-violet-400/50 hover:bg-violet-500/10",
                      state === "correct" && "border-emerald-400/60 bg-emerald-400/15 text-emerald-100",
                      state === "wrong" && "border-rose-400/60 bg-rose-400/15 text-rose-100",
                      state === "dim" && "border-line/40 opacity-45",
                    )}
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg border border-current/20 text-[10px] font-bold">{String.fromCharCode(65 + i)}</span>
                    <span className="flex-1">{opt}</span>
                    {state === "correct" ? <Check className="h-4 w-4" /> : state === "wrong" ? <X className="h-4 w-4" /> : null}
                  </button>
                );
              })}
            </div>

            {choice !== null ? (
              <div className="mt-4 rounded-xl border border-line/60 bg-white/[0.03] p-3">
                <p className={cn("text-xs font-bold", choice === current?.answer ? "text-emerald-300" : "text-rose-300")}>{choice === current?.answer ? "Correct." : `Not quite — the answer is ${String.fromCharCode(65 + (current?.answer ?? 0))}.`}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">{current?.explanation}</p>
                <button onClick={next} className="btn-primary mt-3 w-full">{index + 1 >= set.length ? "See result" : "Next question"}</button>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="card animate-pop p-6">
            <div className="text-center">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-violet-500 to-blue-500 text-white shadow-glow">
                <Trophy className="h-8 w-8" />
              </div>
              <h2 className="mt-3 text-2xl font-extrabold">Practice set complete</h2>
              <p className="mt-1 text-sm text-muted">{score} of {set.length} correct · {Math.round((score / Math.max(1, set.length)) * 100)}% · {fmtClock(elapsed)}</p>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-line/50 bg-white/[0.03] p-2.5"><p className="text-[9px] text-muted">Correct</p><p className="text-sm font-bold text-emerald-300">{score}</p></div>
              <div className="rounded-xl border border-line/50 bg-white/[0.03] p-2.5"><p className="text-[9px] text-muted">Missed</p><p className="text-sm font-bold text-rose-300">{set.length - score}</p></div>
              <div className="rounded-xl border border-line/50 bg-white/[0.03] p-2.5"><p className="text-[9px] text-muted">XP total</p><p className="text-sm font-bold text-violet-300">{saving ? "…" : xp.toLocaleString()}</p></div>
            </div>

            {uniqueWrong.length ? (
              <div className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/5 p-3">
                <p className="text-[11px] font-bold text-rose-200">Topics to revisit</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">{uniqueWrong.map((t) => <span key={t} className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] text-rose-100">{t}</span>)}</div>
                <Link href={`/tutor?q=${encodeURIComponent(`Re-explain ${uniqueWrong[0]} with one worked example`)}`} className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-violet-300">Ask Sage to re-explain <ArrowRight className="h-3 w-3" /></Link>
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-3 text-center text-[11px] text-emerald-200">A clean sweep. Try a tougher subject or a longer set next.</p>
            )}

            {achievements.length ? <p className="mt-3 text-center text-xs font-semibold text-amber-200">🏆 {achievements.join(" · ")}</p> : null}
            <div className="mt-5 flex gap-2">
              <button onClick={() => { setSet(null); window.location.reload(); }} className="btn-primary flex-1"><RotateCcw className="h-4 w-4" /> Back to exams</button>
              <button onClick={() => { setSet(null); window.location.reload(); }} className="btn-ghost flex-1">New set</button>
            </div>
            <p className="mt-2 text-center text-[9px] text-muted">Practice results are stored in your analytics. {saving ? "Saving…" : "Saved."}</p>
          </div>
        )}
      </div>
    </div>
  );
}
