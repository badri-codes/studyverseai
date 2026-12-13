import type { Metadata, Viewport } from "next";
import "./globals.css";
import { cookies } from "next/headers";

export const metadata: Metadata = {
  title: "STUDYVERSE AI — Your AI study universe",
  description:
    "AI tutor, smart study planner, focus guardian, exam prep, learning games and student-life upgrades — all in one calm, focused space.",
  applicationName: "STUDYVERSE AI",
};

export const viewport: Viewport = {
  themeColor: "#08061a",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const theme = cookieStore.get("sv_theme")?.value === "light" ? "light" : "dark";
  return (
    <html lang="en" className={theme} suppressHydrationWarning>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-violet-600 focus:px-4 focus:py-2 focus:text-white">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
