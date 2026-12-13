export type Profile = {
  user_id: string;
  age: number | null;
  grade: string | null;
  institution: string | null;
  board: string | null;
  language: string;
  wake_time: string;
  sleep_time: string;
  study_hours: number;
  school_start: string;
  school_end: string;
  goals: string;
  screen_time: number;
  weak_subjects: string;
  weak_chapters: string;
  subjects: string;
  exam_dates: string;
  onboarded: number;
  xp: number;
  coins: number;
  streak: number;
  best_streak: number;
  last_study_date: string | null;
  focus_target: number;
  distraction_budget: number;
  theme: string;
  created_at: string;
  updated_at: string;
};

export type User = {
  id: string;
  email: string;
  name: string;
  created_at: string;
};

export type Task = {
  id: string;
  user_id: string;
  title: string;
  subject: string;
  chapter: string;
  date: string;
  start_min: number;
  duration: number;
  kind: string;
  source: string;
  done: number;
  created_at: string;
};

export type Exam = {
  id: string;
  user_id: string;
  title: string;
  subject: string;
  date: string;
  syllabus: string;
  created_at: string;
};

export type Note = {
  id: string;
  user_id: string;
  subject: string;
  chapter: string;
  title: string;
  content: string;
  source: string;
  created_at: string;
  updated_at: string;
};

export type Formula = {
  id: string;
  subject: string;
  chapter: string;
  name: string;
  expression: string;
  meaning: string;
  trick: string;
  example: string;
};

export type FormulaProgress = {
  user_id: string;
  formula_id: string;
  due_date: string;
  interval_days: number;
  ease: number;
  reps: number;
  lapses: number;
  last_result: string | null;
  updated_at: string;
};

export type QuizAttempt = {
  id: string;
  user_id: string;
  subject: string;
  kind: string;
  total: number;
  score: number;
  duration_sec: number;
  details: string;
  created_at: string;
};

export type FocusSession = {
  id: string;
  user_id: string;
  minutes: number;
  task: string;
  subject: string;
  distractions: number;
  started_at: string;
  ended_at: string;
  created_at: string;
};

export type Goal = {
  id: string;
  user_id: string;
  title: string;
  metric: string;
  target: number;
  current: number;
  due: string | null;
  created_at: string;
};

export type LifeTask = {
  id: string;
  user_id: string;
  problem: string;
  date: string;
  done: number;
  note: string;
};

export type Material = {
  id: string;
  user_id: string;
  title: string;
  kind: string;
  filename: string;
  mime: string;
  transcript: string;
  status: string;
  notes: string;
  ai_notes: string;
  error: string;
  created_at: string;
  updated_at: string;
};

export type GameQuestion = {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  subject?: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

export type PublicProfile = Omit<Profile, "user_id"> & { name: string; email: string; id: string };

export type EarnedAchievement = { key: string; name: string; description: string; icon: string };

export type ActionResult<T = undefined> = {
  ok: boolean;
  data?: T;
  error?: string;
  code?: string;
  message?: string;
  newAchievements?: EarnedAchievement[];
  used?: number;
  limit?: number;
};
