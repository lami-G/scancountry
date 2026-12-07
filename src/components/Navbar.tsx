import Link from "next/link";
import { Compass, Globe2, QrCode } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar({ showQuickJump = true }: { showQuickJump?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group inline-flex min-w-0 items-center gap-2 text-[var(--text-primary)] sm:gap-2.5"
        >
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm transition-transform duration-200 group-hover:scale-105 dark:bg-sky-500 dark:text-slate-950">
            <QrCode className="h-4.5 w-4.5" />
          </span>
          <div className="flex min-w-0 flex-col leading-none">
            <span className="truncate text-base font-bold tracking-tight">AtlasQR</span>
            <span className="hidden truncate text-[11px] font-medium text-[var(--text-secondary)] min-[420px]:block">
              Global Country Profiles
            </span>
          </div>
        </Link>

        <nav className="flex shrink-0 items-center gap-2 sm:gap-4">
          {showQuickJump ? (
            <>
              <a
                href="#explorer"
                className="hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] sm:inline-flex"
              >
                <Globe2 className="h-4 w-4" />
                Explore 197 Nations
              </a>
              <a
                href="#generator"
                className="hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] sm:inline-flex"
              >
                <QrCode className="h-4 w-4" />
                QR Studio
              </a>
            </>
          ) : (
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] shadow-xs transition hover:bg-[var(--bg-subtle)] sm:px-3.5 sm:text-sm"
            >
              <Compass className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              <span>All Countries</span>
            </Link>
          )}
          <Link
            href="/country/ethiopia"
            className="hidden items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-slate-400 hover:text-[var(--text-primary)] md:inline-flex"
          >
            Spotlight: Ethiopia
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
