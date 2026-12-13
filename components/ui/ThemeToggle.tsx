"use client";

import { useTransition } from "react";
import { Moon, Sun } from "lucide-react";
import { setThemeAction } from "@/app/actions/auth";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [pending, startTransition] = useTransition();
  const isLight = () => typeof document !== "undefined" && document.documentElement.classList.contains("light");

  function toggle() {
    const next = isLight() ? "dark" : "light";
    document.documentElement.classList.toggle("light", next === "light");
    document.cookie = `sv_theme=${next}; path=/; max-age=31536000; samesite=lax`;
    startTransition(async () => {
      await setThemeAction(next);
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isLight() ? "Switch to dark mode" : "Switch to light mode"}
      title="Toggle theme"
      disabled={pending}
      className={compact ? "rounded-xl border border-line/60 bg-white/5 p-2.5 text-muted transition-colors hover:text-ink" : "btn-ghost !px-3 !py-2"}
    >
      <Sun className="hidden h-4 w-4 dark:block" aria-hidden="true" />
      <Moon className="h-4 w-4 dark:hidden" aria-hidden="true" />
      {!compact && <span className="text-xs">Theme</span>}
    </button>
  );
}
