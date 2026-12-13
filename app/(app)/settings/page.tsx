import { requireOnboarded } from "@/lib/auth";
import { all, dateKey, one } from "@/lib/db";
import { aiStatus } from "@/lib/ai";
import { SettingsView } from "@/components/settings/SettingsView";

export default async function SettingsPage() {
  const { user, profile } = await requireOnboarded();
  const usage = one<{ count: number }>("SELECT count FROM ai_usage WHERE user_id = ? AND date = ?", user.id, dateKey());
  const counts = {
    tasks: one<{ c: number }>("SELECT COUNT(*) AS c FROM tasks WHERE user_id = ?", user.id)?.c ?? 0,
    notes: one<{ c: number }>("SELECT COUNT(*) AS c FROM notes WHERE user_id = ?", user.id)?.c ?? 0,
    focus: one<{ c: number }>("SELECT COUNT(*) AS c FROM focus_sessions WHERE user_id = ?", user.id)?.c ?? 0,
    quizzes: one<{ c: number }>("SELECT COUNT(*) AS c FROM quiz_attempts WHERE user_id = ?", user.id)?.c ?? 0,
    materials: one<{ c: number }>("SELECT COUNT(*) AS c FROM materials WHERE user_id = ?", user.id)?.c ?? 0,
    achievements: one<{ c: number }>("SELECT COUNT(*) AS c FROM achievements WHERE user_id = ?", user.id)?.c ?? 0,
  };
  const subjects = all<{ subject: string }>("SELECT DISTINCT subject FROM notes WHERE user_id = ?", user.id).map((r) => r.subject);
  return (
    <SettingsView
      user={{ name: user.name, email: user.email, created_at: user.created_at }}
      profile={profile}
      ai={aiStatus()}
      aiUsed={usage?.count ?? 0}
      counts={counts}
      noteSubjects={subjects}
    />
  );
}
