import type { Exam, Profile, Task } from "./types";
import { addDays, dateKey, parseJson } from "./db";

export type PlanTask = Omit<Task, "id" | "user_id" | "done" | "created_at">;

function toMin(hhmm: string): number {
  const [h, m] = hhmm.split(":").map((n) => parseInt(n, 10));
  return (isNaN(h) ? 7 : h) * 60 + (isNaN(m) ? 0 : m);
}

export function fmtTime(min: number): string {
  const m = ((min % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, "0");
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mm} ${suffix}`;
}

type Priority = { subject: string; score: number };

export function prioritizedSubjects(profile: Profile, exams: Exam[], today = dateKey()): Priority[] {
  const subjects: string[] = parseJson(profile.subjects, []);
  const weak: string[] = parseJson(profile.weak_subjects, []);
  const list = subjects.length ? subjects : weak.length ? weak : ["General Study"];
  return list
    .map((subject) => {
      let score = 1;
      if (weak.includes(subject)) score += 2.5;
      const nextExam = exams
        .filter((e) => e.subject === subject && e.date >= today)
        .sort((a, b) => a.date.localeCompare(b.date))[0];
      if (nextExam) {
        const days = Math.max(0, Math.round((new Date(nextExam.date + "T12:00:00").getTime() - new Date(today + "T12:00:00").getTime()) / 86400000));
        score += days <= 3 ? 4 : days <= 7 ? 3 : days <= 14 ? 2 : 1;
      }
      return { subject, score };
    })
    .sort((a, b) => b.score - a.score);
}

/** Fill subject slots with a weighted round-robin, avoiding immediate repeats where possible. */
function buildSubjectQueue(priorities: Priority[], slots: number): string[] {
  const queue: string[] = [];
  let remaining = priorities.map((p) => ({ ...p, weight: p.score }));
  while (queue.length < slots) {
    const total = remaining.reduce((s, r) => s + r.weight, 0);
    let pick = Math.random() * total;
    let chosen = remaining[0];
    for (const r of remaining) {
      pick -= r.weight;
      if (pick <= 0) { chosen = r; break; }
    }
    if (queue.length && chosen.subject === queue[queue.length - 1] && remaining.length > 1) {
      chosen = remaining.find((r) => r.subject !== chosen.subject) ?? chosen;
    }
    queue.push(chosen.subject);
    chosen.weight = Math.max(0.5, chosen.weight - 1);
  }
  return queue;
}

const MEALS = [
  { title: "Breakfast + water", start: 7 * 60 + 15, duration: 25 },
  { title: "Lunch & screen-free reset", start: 13 * 60, duration: 35 },
  { title: "Dinner", start: 20 * 60, duration: 35 },
];

export function generatePlan(profile: Profile, exams: Exam[], startDate = dateKey(), days = 7): PlanTask[] {
  const wake = Math.max(4 * 60, toMin(profile.wake_time || "07:00"));
  const sleep = Math.max(wake + 8 * 60, toMin(profile.sleep_time || "23:00"));
  const schoolStart = toMin(profile.school_start || "08:30");
  const schoolEnd = toMin(profile.school_end || "14:30");
  const dailyMinutes = Math.min(10, Math.max(0.5, profile.study_hours || 3)) * 60;
  const blockLen = dailyMinutes / 3 < 45 ? 25 : 45;
  const blockCount = Math.max(1, Math.round(dailyMinutes / blockLen));
  const priorities = prioritizedSubjects(profile, exams, startDate);
  const weak: string[] = parseJson(profile.weak_subjects, []);
  const tasks: PlanTask[] = [];

  for (let d = 0; d < days; d++) {
    const date = addDays(startDate, d);
    const weekday = new Date(date + "T12:00:00").getDay();
    const isSchool = weekday >= 1 && weekday <= 5;
    const queue = buildSubjectQueue(priorities, blockCount);
    const dayStart = wake + 45;
    const dayEnd = sleep - 45;

    // Non-negotiable body basics
    tasks.push({ title: "Move your body — 20 min", subject: "", chapter: "", date, start_min: wake + 20, duration: 20, kind: "exercise", source: "planner" });
    for (const meal of MEALS) {
      if (meal.start > wake && meal.start < sleep - 60 && !(isSchool && meal.start > schoolStart && meal.start < schoolEnd)) {
        tasks.push({ title: meal.title, subject: "", chapter: "", date, start_min: meal.start, duration: meal.duration, kind: "meal", source: "planner" });
      }
    }

    const slots: number[] = [];
    for (let t = dayStart; t + blockLen <= dayEnd; t += blockLen + 10) {
      const isSchoolTime = isSchool && t + blockLen > schoolStart && t < schoolEnd;
      const overlapsMeal = tasks.some((x) => x.date === date && x.kind === "meal" && t < x.start_min + x.duration && t + blockLen > x.start_min);
      if (!isSchoolTime && !overlapsMeal) slots.push(t);
    }

    // Prefer after-school / morning slots evenly; cap to target block count.
    const chosenSlots = slots.slice(0, blockCount);
    chosenSlots.forEach((start, i) => {
      const subject = queue[i] ?? priorities[0].subject;
      const isWeak = weak.includes(subject);
      const revision = d % 3 === 2 && i === chosenSlots.length - 1;
      const title = revision
        ? `Active recall revision — ${subject}`
        : isWeak
          ? `Targeted practice — ${subject}`
          : `Study block — ${subject}`;
      tasks.push({
        title,
        subject,
        chapter: "",
        date,
        start_min: start,
        duration: blockLen,
        kind: revision ? "revision" : "study",
        source: "planner",
      });
    });

    const urgentExam = exams
      .filter((e) => e.date >= date && e.date <= addDays(date, 10))
      .sort((a, b) => a.date.localeCompare(b.date))[0];
    if (urgentExam) {
      const start = chosenSlots[0] ? Math.min(dayEnd - 30, chosenSlots[0] + blockLen + 10) : dayStart;
      tasks.push({
        title: `Exam sprint — ${urgentExam.title}`,
        subject: urgentExam.subject,
        chapter: "",
        date,
        start_min: start,
        duration: 30,
        kind: "exam-prep",
        source: "planner",
      });
    }

    tasks.push({
      title: "Wind down — screens away",
      subject: "",
      chapter: "",
      date,
      start_min: Math.max(wake, sleep - 25),
      duration: 25,
      kind: "wind-down",
      source: "planner",
    });
  }

  return tasks.sort((a, b) => (a.date === b.date ? a.start_min - b.start_min : a.date.localeCompare(b.date)));
}

/** Rescue My Day: a realistic, gentle plan for the remaining hours today. */
export function rescueToday(profile: Profile, exams: Exam[], now = new Date()): PlanTask[] {
  const today = dateKey(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const sleep = Math.max(nowMin + 60, toMin(profile.sleep_time || "23:00"));
  const priorities = prioritizedSubjects(profile, exams, today);
  const minutesLeft = Math.max(0, sleep - nowMin - 30);
  const tasks: PlanTask[] = [];
  if (minutesLeft < 20) {
    tasks.push({
      title: "Minimum viable session — 10 min recall",
      subject: priorities[0]?.subject ?? "General Study",
      chapter: "", date: today, start_min: nowMin, duration: 10, kind: "study", source: "planner",
    });
    return tasks;
  }
  const blocks = Math.min(4, Math.floor(minutesLeft / 35));
  const blockLen = minutesLeft < 90 ? 20 : 30;
  const queue = buildSubjectQueue(priorities, Math.max(1, blocks));
  let t = nowMin;
  for (let i = 0; i < Math.max(1, blocks); i++) {
    const subject = queue[i] ?? priorities[0].subject;
    tasks.push({
      title: i === 0 ? `Restart gently — ${subject}` : `Focus block — ${subject}`,
      subject, chapter: "", date: today, start_min: t, duration: blockLen,
      kind: i === 0 ? "study" : "study", source: "planner",
    });
    t += blockLen + 10;
    if (t + blockLen > sleep - 20) break;
  }
  return tasks;
}
