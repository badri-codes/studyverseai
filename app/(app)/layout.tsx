import { requireOnboarded } from "@/lib/auth";
import { levelProgress } from "@/lib/progress";
import { Sidebar } from "@/components/Sidebar";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { greeting } from "@/lib/format";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await requireOnboarded();
  const lp = levelProgress(profile.xp);
  return (
    <div className="min-h-dvh">
      <Sidebar name={user.name} level={lp.level} pct={lp.pct} xp={profile.xp} streak={profile.streak} coins={profile.coins} />
      <div className="lg:pl-72">
        <div className="hidden items-center justify-between border-b border-line/40 px-8 py-4 lg:flex">
          <div>
            <p className="text-xs font-medium text-muted">{greeting()}, {user.name.split(" ")[0]} · {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
            <p className="text-sm font-semibold">Your universe is ready.</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="chip">Level {lp.level} · {profile.xp.toLocaleString()} XP</span>
            <ThemeToggle compact />
          </div>
        </div>
        <main id="main" className="mx-auto w-full max-w-[1280px] px-4 pb-28 pt-4 sm:px-6 lg:px-8 lg:pb-14 lg:pt-6">
          {children}
        </main>
      </div>
    </div>
  );
}
