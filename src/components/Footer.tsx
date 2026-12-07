import Link from "next/link";
import { Globe2, QrCode } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/70">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-sm font-bold tracking-tight text-[var(--text-primary)]">
            <QrCode className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            <span>AtlasQR</span>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[var(--text-secondary)]">
            Interactive country-based QR code studio powered by Natural Earth cartographic
            geometries, World Bank demographic statistics, and crisp vector flag assets for 197
            countries worldwide.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[var(--text-secondary)]">
          <Link href="/" className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]">
            <Globe2 className="h-3.5 w-3.5" />
            Country Directory
          </Link>
          <Link href="/country/ethiopia" className="hover:text-[var(--text-primary)]">
            Ethiopia
          </Link>
          <Link href="/country/japan" className="hover:text-[var(--text-primary)]">
            Japan
          </Link>
          <Link href="/country/brazil" className="hover:text-[var(--text-primary)]">
            Brazil
          </Link>
          <Link href="/country/france" className="hover:text-[var(--text-primary)]">
            France
          </Link>
        </div>
      </div>
    </footer>
  );
}
