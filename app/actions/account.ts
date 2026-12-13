"use server";

import fs from "node:fs/promises";
import path from "node:path";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { getCurrentUser, verifyPassword, destroySession } from "@/lib/auth";
import { all, run, one, nowIso } from "@/lib/db";
import type { ActionResult } from "@/lib/types";

const TABLES: { table: string; key: string }[] = [
  { table: "profiles", key: "profile" },
  { table: "tasks", key: "tasks" },
  { table: "exams", key: "exams" },
  { table: "notes", key: "notes" },
  { table: "formula_progress", key: "formula_progress" },
  { table: "quiz_attempts", key: "quiz_attempts" },
  { table: "focus_sessions", key: "focus_sessions" },
  { table: "habit_logs", key: "habits" },
  { table: "life_tasks", key: "life_tasks" },
  { table: "goals", key: "goals" },
  { table: "budget", key: "budget" },
  { table: "materials", key: "materials" },
  { table: "ai_chats", key: "ai_chats" },
  { table: "ai_messages", key: "ai_messages" },
  { table: "achievements", key: "achievements" },
];

export async function exportDataAction(): Promise<ActionResult<{ filename: string; json: string }>> {
  const current = await getCurrentUser();
  if (!current) return { ok: false, error: "Session expired." };
  const payload: Record<string, unknown> = {
    exported_at: nowIso(),
    account: { name: current.user.name, email: current.user.email, created_at: current.user.created_at },
  };
  for (const { table, key } of TABLES) {
    payload[key] = all(`SELECT * FROM ${table} WHERE user_id = ?`, current.user.id);
  }
  const json = JSON.stringify(payload, null, 2);
  return { ok: true, data: { filename: `studyverse-export-${new Date().toISOString().slice(0, 10)}.json`, json }, message: "Your data export is ready." };
}

export async function deleteAccountAction(password: string): Promise<ActionResult> {
  const current = await getCurrentUser();
  if (!current) return { ok: false, error: "Session expired." };
  const row = one<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = ?", current.user.id);
  if (!row || !verifyPassword(String(password || ""), row.password_hash)) {
    return { ok: false, error: "Password is incorrect. Your account was not deleted." };
  }
  const materials = all<{ filename: string }>("SELECT filename FROM materials WHERE user_id = ?", current.user.id);
  const uploadDir = path.join(process.env.STUDYVERSE_DATA_DIR || path.join(process.cwd(), "data"), "uploads");
  for (const m of materials) {
    if (m.filename) {
      try { await fs.unlink(path.join(uploadDir, m.filename)); } catch { /* ignore */ }
    }
  }
  run("DELETE FROM users WHERE id = ?", current.user.id);
  await destroySession();
  redirect("/");
}

export async function changePasswordAction(currentPassword: string, newPassword: string): Promise<ActionResult> {
  const current = await getCurrentUser();
  if (!current) return { ok: false, error: "Session expired." };
  const row = one<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = ?", current.user.id);
  if (!row || !verifyPassword(String(currentPassword || ""), row.password_hash)) return { ok: false, error: "Current password is incorrect." };
  if (String(newPassword).length < 8 || !/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
    return { ok: false, error: "New password needs 8+ characters, at least one letter and one number." };
  }
  const { hashPassword } = await import("@/lib/auth");
  run("UPDATE users SET password_hash = ? WHERE id = ?", hashPassword(newPassword), current.user.id);
  run("DELETE FROM sessions WHERE user_id = ?", current.user.id);
  const store = await cookies();
  store.delete("sv_session");
  revalidatePath("/settings");
  return { ok: true, message: "Password changed. Please sign in again." };
}
