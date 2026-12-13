-- ===========================================================================
-- STUDYVERSE AI — Supabase / PostgreSQL schema with Row Level Security
-- ===========================================================================
-- The shipped app runs on local SQLite (see lib/db.ts) so it works with zero
-- external services. This file is the production-ready Supabase equivalent
-- for teams that want hosted auth + Postgres.
--
-- Run once in the Supabase SQL editor on a fresh project:
--   1. Authentication > Providers: enable Email.
--   2. Paste and run this file.
--   3. (Optional) Create a private Storage bucket named "materials" for uploads.
--
-- Every user-owned table is protected by RLS: a signed-in user can only read
-- and write rows where user_id = auth.uid(). Reference banks (formulas,
-- question_bank) are read-only for authenticated users.
-- ===========================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Shared helper: keep updated_at fresh
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  age integer,
  grade text,
  institution text,
  board text,
  language text not null default 'English',
  wake_time text not null default '07:00',
  sleep_time text not null default '23:00',
  study_hours real not null default 3,
  school_start text not null default '08:30',
  school_end text not null default '14:30',
  goals text not null default '',
  screen_time real not null default 4,
  weak_subjects jsonb not null default '[]'::jsonb,
  weak_chapters text not null default '',
  subjects jsonb not null default '[]'::jsonb,
  exam_dates jsonb not null default '[]'::jsonb,
  onboarded boolean not null default false,
  xp integer not null default 0,
  coins integer not null default 0,
  streak integer not null default 0,
  best_streak integer not null default 0,
  last_study_date date,
  focus_target integer not null default 90,
  distraction_budget integer not null default 120,
  theme text not null default 'dark',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own" on public.profiles
  for delete to authenticated using (auth.uid() = user_id);

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Create a profile automatically on signup.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (user_id) values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Tasks / planner
-- ---------------------------------------------------------------------------
create table if not exists public.tasks (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  subject text not null default '',
  chapter text not null default '',
  date date not null,
  start_min integer not null default 480,
  duration integer not null default 45,
  kind text not null default 'study',
  source text not null default 'manual',
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_tasks_user_date on public.tasks(user_id, date);
alter table public.tasks enable row level security;

drop policy if exists "tasks_own" on public.tasks;
create policy "tasks_own" on public.tasks
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Exams + syllabus
-- ---------------------------------------------------------------------------
create table if not exists public.exams (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  subject text not null default '',
  date date not null,
  syllabus jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_exams_user_date on public.exams(user_id, date);
alter table public.exams enable row level security;

drop policy if exists "exams_own" on public.exams;
create policy "exams_own" on public.exams
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Notes
-- ---------------------------------------------------------------------------
create table if not exists public.notes (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null default '',
  chapter text not null default '',
  title text not null,
  content text not null default '',
  source text not null default 'manual',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_notes_user_updated on public.notes(user_id, updated_at desc);
alter table public.notes enable row level security;

drop policy if exists "notes_own" on public.notes;
create policy "notes_own" on public.notes
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop trigger if exists notes_touch_updated_at on public.notes;
create trigger notes_touch_updated_at
  before update on public.notes
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Formula Vault (public bank) + per-user spaced repetition
-- ---------------------------------------------------------------------------
create table if not exists public.formulas (
  id text primary key,
  subject text not null,
  chapter text not null,
  name text not null,
  expression text not null,
  meaning text not null,
  trick text not null default '',
  example text not null default ''
);
create index if not exists idx_formulas_subject on public.formulas(subject);
alter table public.formulas enable row level security;

drop policy if exists "formulas_read_authenticated" on public.formulas;
create policy "formulas_read_authenticated" on public.formulas
  for select to authenticated using (true);

create table if not exists public.formula_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  formula_id text not null references public.formulas(id) on delete cascade,
  due_date date not null,
  interval_days integer not null default 1,
  ease real not null default 2.5,
  reps integer not null default 0,
  lapses integer not null default 0,
  last_result text,
  updated_at timestamptz not null default now(),
  primary key (user_id, formula_id)
);
alter table public.formula_progress enable row level security;

drop policy if exists "formula_progress_own" on public.formula_progress;
create policy "formula_progress_own" on public.formula_progress
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Question bank (public) + quiz attempts
-- ---------------------------------------------------------------------------
create table if not exists public.question_bank (
  id text primary key,
  subject text not null,
  topic text not null,
  difficulty text not null,
  prompt text not null,
  options jsonb not null,
  answer integer not null,
  explanation text not null
);
create index if not exists idx_question_bank_subject on public.question_bank(subject);
alter table public.question_bank enable row level security;

drop policy if exists "question_bank_read_authenticated" on public.question_bank;
create policy "question_bank_read_authenticated" on public.question_bank
  for select to authenticated using (true);

create table if not exists public.quiz_attempts (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null default '',
  kind text not null default 'quiz',
  total integer not null default 0,
  score integer not null default 0,
  duration_sec integer not null default 0,
  details jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_quiz_user_created on public.quiz_attempts(user_id, created_at desc);
alter table public.quiz_attempts enable row level security;

drop policy if exists "quiz_attempts_own" on public.quiz_attempts;
create policy "quiz_attempts_own" on public.quiz_attempts
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Focus sessions
-- ---------------------------------------------------------------------------
create table if not exists public.focus_sessions (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  minutes integer not null,
  task text not null default '',
  subject text not null default '',
  distractions integer not null default 0,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_focus_user_started on public.focus_sessions(user_id, started_at desc);
alter table public.focus_sessions enable row level security;

drop policy if exists "focus_sessions_own" on public.focus_sessions;
create policy "focus_sessions_own" on public.focus_sessions
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Habits, life upgrades, goals, budget
-- ---------------------------------------------------------------------------
create table if not exists public.habit_logs (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  habit text not null,
  date date not null,
  value real not null default 1,
  unique (user_id, habit, date)
);
alter table public.habit_logs enable row level security;

drop policy if exists "habit_logs_own" on public.habit_logs;
create policy "habit_logs_own" on public.habit_logs
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.life_tasks (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  problem text not null,
  date date not null,
  done boolean not null default false,
  note text not null default '',
  unique (user_id, problem, date)
);
alter table public.life_tasks enable row level security;

drop policy if exists "life_tasks_own" on public.life_tasks;
create policy "life_tasks_own" on public.life_tasks
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.goals (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  metric text not null default 'sessions',
  target real not null default 10,
  current real not null default 0,
  due date,
  created_at timestamptz not null default now()
);
alter table public.goals enable row level security;

drop policy if exists "goals_own" on public.goals;
create policy "goals_own" on public.goals
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.budget (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  kind text not null default 'expense',
  category text not null default 'other',
  amount real not null,
  note text not null default '',
  created_at timestamptz not null default now()
);
alter table public.budget enable row level security;

drop policy if exists "budget_own" on public.budget;
create policy "budget_own" on public.budget
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Uploaded materials (video / audio / transcript) + generated notes
-- Store bytes in a private Storage bucket named "materials"; keep metadata here.
-- ---------------------------------------------------------------------------
create table if not exists public.materials (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  kind text not null default 'video',
  filename text not null default '',
  mime text not null default '',
  transcript text not null default '',
  status text not null default 'uploaded',
  notes text not null default '',
  ai_notes text not null default '',
  error text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_materials_user_created on public.materials(user_id, created_at desc);
alter table public.materials enable row level security;

drop policy if exists "materials_own" on public.materials;
create policy "materials_own" on public.materials
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop trigger if exists materials_touch_updated_at on public.materials;
create trigger materials_touch_updated_at
  before update on public.materials
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- AI chats and generated questions
-- ---------------------------------------------------------------------------
create table if not exists public.ai_chats (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  material_id text,
  created_at timestamptz not null default now()
);
alter table public.ai_chats enable row level security;

drop policy if exists "ai_chats_own" on public.ai_chats;
create policy "ai_chats_own" on public.ai_chats
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.ai_messages (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  chat_id text not null references public.ai_chats(id) on delete cascade,
  role text not null,
  content text not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_ai_messages_chat on public.ai_messages(chat_id, created_at);
alter table public.ai_messages enable row level security;

drop policy if exists "ai_messages_own" on public.ai_messages;
create policy "ai_messages_own" on public.ai_messages
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.ai_questions (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null default '',
  topic text not null default '',
  payload jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.ai_questions enable row level security;

drop policy if exists "ai_questions_own" on public.ai_questions;
create policy "ai_questions_own" on public.ai_questions
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Achievements + AI usage metering
-- ---------------------------------------------------------------------------
create table if not exists public.achievements (
  user_id uuid not null references auth.users(id) on delete cascade,
  key text not null,
  earned_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.achievements enable row level security;

drop policy if exists "achievements_own" on public.achievements;
create policy "achievements_own" on public.achievements
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  count integer not null default 0,
  primary key (user_id, date)
);
alter table public.ai_usage enable row level security;

drop policy if exists "ai_usage_own" on public.ai_usage;
create policy "ai_usage_own" on public.ai_usage
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Server-only tables
-- ---------------------------------------------------------------------------
-- Supabase Auth owns sessions, so the local `sessions` and `login_attempts`
-- tables are not needed. If you add custom rate limiting, keep that table
-- accessible only through the service role (never expose it to clients).
--
-- AI provider keys must live in server environment variables (or Supabase
-- Edge Function secrets), never in a public table or NEXT_PUBLIC_* variable.

-- ---------------------------------------------------------------------------
-- Seed reference banks
-- ---------------------------------------------------------------------------
-- The formula and question banks live in lib/content.ts so the local build can
-- seed them without network access. To load them into Supabase, export the
-- FORMULAS / QUESTIONS arrays and insert with the service role:
--
--   insert into public.formulas (id, subject, chapter, name, expression, meaning, trick, example)
--   values (...);
--
--   insert into public.question_bank (id, subject, topic, difficulty, prompt, options, answer, explanation)
--   values (..., '["A","B","C","D"]'::jsonb, ...);
--
-- Reference banks are read-only to signed-in users; only the service role can
-- write them once RLS is enabled.
