import { Navbar } from "@/components/Navbar";

export default function CountryProfileLoading() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar showQuickJump={false} />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <div className="h-4 w-48 animate-pulse rounded-lg bg-[var(--bg-subtle)]" />
        <div className="grid gap-8 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 lg:grid-cols-12">
          <div className="aspect-[4/3] animate-pulse rounded-2xl bg-[var(--bg-subtle)] lg:col-span-5" />
          <div className="space-y-4 lg:col-span-7">
            <div className="h-6 w-32 animate-pulse rounded-full bg-[var(--bg-subtle)]" />
            <div className="h-12 w-2/3 animate-pulse rounded-xl bg-[var(--bg-subtle)]" />
            <div className="h-24 w-full animate-pulse rounded-xl bg-[var(--bg-subtle)]" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            />
          ))}
        </div>
      </main>
    </div>
  );
}
