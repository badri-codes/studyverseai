"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BarChart3, BookOpenCheck, Bot, CalendarRange, ChevronRight, Coins, Flame, Gamepad2, GraduationCap,
  HeartPulse, LayoutDashboard, LogOut, Menu, Music4, NotebookPen, Settings, Sigma, Sparkles, Timer, Video, X,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { Modal } from "@/components/ui/Modal";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { cn } from "@/components/ui/Primitives";

type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }> };

const GROUPS: { title: string; items: NavItem[] }[] = [
  { title: "Study", items: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/tutor", label: "AI Tutor", icon: Bot },
    { href: "/planner", label: "Study Planner", icon: CalendarRange },
  ] },
  { title: "Practice", items: [
    { href: "/focus", label: "Focus Guardian", icon: Timer },
    { href: "/games", label: "Games Arena", icon: Gamepad2 },
    { href: "/formulas", label: "Formula Vault", icon: Sigma },
  ] },
  { title: "Create", items: [
    { href: "/notes", label: "Notes Organiser", icon: NotebookPen },
    { href: "/video-notes", label: "Video → Notes", icon: Video },
    { href: "/music", label: "Music Studio", icon: Music4 },
  ] },
  { title: "Grow", items: [
    { href: "/exams", label: "Exam Centre", icon: GraduationCap },
    { href: "/upgrade", label: "Life Upgrade", icon: HeartPulse },
    { href: "/analytics", label: "Analytics", icon: BarChart3 },
  ] },
];

function Logo() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5" aria-label="STUDYVERSE AI home">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 via-indigo-500 to-blue-500 shadow-glow">
        <Sparkles className="h-4.5 w-4.5 h-5 w-5 text-white" />
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-cyan-300" />
      </span>
      <span className="text-[15px] font-extrabold tracking-tight">
        STUDYVERSE <span className="gradient-text">AI</span>
      </span>
    </Link>
  );
}

export function Sidebar({
  name,
  level,
  pct,
  xp,
  streak,
  coins,
}: {
  name: string;
  level: number;
  pct: number;
  xp: number;
  streak: number;
  coins: number;
}) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const initials = name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  const links = (onNavigate?: () => void) =>
    GROUPS.map((group) => (
      <div key={group.title} className="mb-4">
        <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-muted/70">{group.title}</p>
        <div className="space-y-0.5">
          {group.items.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} onClick={onNavigate} className={cn("nav-link", isActive(item.href) && "active")}>
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {isActive(item.href) && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
              </Link>
            );
          })}
        </div>
      </div>
    ));

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-line/50 bg-[rgb(var(--nav))]/80 backdrop-blur-xl lg:flex">
        <div className="flex h-20 items-center px-5">
          <Logo />
        </div>
        <div className="mx-4 mb-4 rounded-2xl border border-line/50 bg-gradient-to-br from-violet-500/15 via-indigo-500/5 to-transparent p-3.5">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 text-sm font-bold text-white">{initials}</div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{name}</p>
              <p className="flex items-center gap-2 text-[11px] text-muted">
                <span className="flex items-center gap-0.5"><Flame className="h-3 w-3 text-amber-400" />{streak}d</span>
                <span className="flex items-center gap-0.5"><Coins className="h-3 w-3 text-yellow-300" />{coins}</span>
              </p>
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-center justify-between text-[10px] text-muted">
              <span>Level {level}</span>
              <span>{xp.toLocaleString()} XP</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-cyan-300" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
        <nav className="no-scrollbar flex-1 overflow-y-auto px-3 pb-2" aria-label="Main navigation">
          {links()}
        </nav>
        <div className="border-t border-line/50 p-3">
          <Link href="/settings" className={cn("nav-link", isActive("/settings") && "active")}>
            <Settings className="h-4 w-4" /> Settings
          </Link>
          <div className="mt-1 flex items-center gap-1">
            <form action={logoutAction} className="flex-1">
              <button type="submit" className="nav-link w-full text-left">
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </form>
            <ThemeToggle compact />
          </div>
        </div>
      </aside>

      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line/50 bg-[rgb(var(--bg))]/85 px-4 backdrop-blur-xl lg:hidden">
        <Logo />
        <div className="flex items-center gap-2">
          <span className="chip !px-2.5 !py-1"><Flame className="h-3 w-3 text-amber-400" />{streak}</span>
          <ThemeToggle compact />
          <button onClick={() => setMoreOpen(true)} className="rounded-xl border border-line/60 bg-white/5 p-2.5 text-muted" aria-label="Open menu">
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line/60 bg-[rgb(var(--nav))]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden" aria-label="Primary navigation">
        {[
          { href: "/dashboard", label: "Home", icon: LayoutDashboard },
          { href: "/tutor", label: "Tutor", icon: Bot },
          { href: "/planner", label: "Plan", icon: CalendarRange },
          { href: "/focus", label: "Focus", icon: Timer },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={cn("flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium", isActive(item.href) ? "text-violet-300" : "text-muted")}>
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
        <button onClick={() => setMoreOpen(true)} className="flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium text-muted">
          <Menu className="h-5 w-5" /> More
        </button>
      </nav>

      <Modal open={moreOpen} onClose={() => setMoreOpen(false)} title="Your universe" description="Everything you need, one tap away.">
        <div className="max-h-[60vh] overflow-y-auto pr-1">
          {links(() => setMoreOpen(false))}
          <div className="mt-2 border-t border-line/60 pt-2">
            <Link href="/settings" onClick={() => setMoreOpen(false)} className="nav-link"><Settings className="h-4 w-4" /> Settings</Link>
            <Link href="/upgrade" onClick={() => setMoreOpen(false)} className="nav-link"><HeartPulse className="h-4 w-4" /> Life Upgrade</Link>
            <Link href="/games" onClick={() => setMoreOpen(false)} className="nav-link"><Gamepad2 className="h-4 w-4" /> Games Arena</Link>
            <Link href="/formulas" onClick={() => setMoreOpen(false)} className="nav-link"><BookOpenCheck className="h-4 w-4" /> Formula Vault</Link>
            <form action={logoutAction}>
              <button type="submit" className="nav-link w-full text-left"><LogOut className="h-4 w-4" /> Sign out</button>
            </form>
          </div>
        </div>
      </Modal>
    </>
  );
}

export function MobileTopBar() {
  return null;
}
