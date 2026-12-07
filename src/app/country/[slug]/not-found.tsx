import Link from "next/link";
import { ArrowLeft, Globe2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function CountryNotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar showQuickJump={false} />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-24 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[var(--bg-subtle)] text-sky-600 dark:text-sky-400">
          <Globe2 className="h-8 w-8" />
        </div>
        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
          Country Profile Not Found
        </h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
          We couldn&apos;t locate a country matching that URL or ISO code. Browse all 197 nations
          in the AtlasQR directory to generate or preview any profile.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to AtlasQR Directory
        </Link>
      </main>
      <Footer />
    </div>
  );
}
