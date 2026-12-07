"use client";

import Link from "next/link";
import { ArrowUpRight, Check, Filter, Globe2, Search, X } from "lucide-react";
import type { Continent, CountryRecord } from "@/types/country";
import { CONTINENTS, formatPopulation } from "@/lib/countries";

export type SortMode = "name" | "population" | "area";

interface CountryExplorerProps {
  countries: CountryRecord[];
  allCount: number;
  continentCounts: Record<string, number>;
  selectedSlug: string;
  searchQuery: string;
  activeContinent: Continent | "All";
  sortMode: SortMode;
  onSearchChange: (val: string) => void;
  onContinentChange: (continent: Continent | "All") => void;
  onSortChange: (sort: SortMode) => void;
  onSelectCountry: (country: CountryRecord, scrollToGenerator?: boolean) => void;
}

export function CountryExplorer({
  countries,
  allCount,
  continentCounts,
  selectedSlug,
  searchQuery,
  activeContinent,
  sortMode,
  onSearchChange,
  onContinentChange,
  onSortChange,
  onSelectCountry,
}: CountryExplorerProps) {
  const filterTabs: (Continent | "All")[] = ["All", ...CONTINENTS];

  return (
    <section id="explorer" className="min-w-0 space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-sky-700 dark:text-sky-400">
            <Globe2 className="h-3.5 w-3.5" />
            Interactive Country Explorer
          </div>
          <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Select any country to generate its QR code
          </h2>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative w-full min-w-0 sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter by name, capital, ISO..."
              aria-label="Filter countries"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pr-9 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] shadow-2xs outline-none transition focus:border-sky-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear filter search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] shadow-2xs">
            <Filter className="h-3.5 w-3.5" />
            <label htmlFor="sort-select" className="sr-only">
              Sort countries
            </label>
            <select
              id="sort-select"
              value={sortMode}
              onChange={(e) => onSortChange(e.target.value as SortMode)}
              className="bg-transparent text-xs font-semibold text-[var(--text-primary)] outline-none cursor-pointer"
            >
              <option value="name" className="bg-[var(--bg-surface)]">
                Sort: A–Z
              </option>
              <option value="population" className="bg-[var(--bg-surface)]">
                Sort: Population
              </option>
              <option value="area" className="bg-[var(--bg-surface)]">
                Sort: Area
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Continent Filter Pills */}
      <div className="-mx-1 flex max-w-full items-center gap-2 overflow-x-auto px-1 pb-1">
        {filterTabs.map((tab) => {
          const isActive = activeContinent === tab;
          const count = tab === "All" ? allCount : continentCounts[tab] || 0;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => onContinentChange(tab)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? "border-slate-900 bg-slate-900 text-white shadow-sm dark:border-sky-500 dark:bg-sky-500 dark:text-slate-950"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-slate-400 hover:text-[var(--text-primary)] dark:hover:border-slate-600"
              }`}
            >
              <span>{tab}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  isActive
                    ? "bg-white/20 text-white dark:bg-slate-950/20 dark:text-slate-950"
                    : "bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
        <span>
          Showing <strong className="text-[var(--text-primary)]">{countries.length}</strong>{" "}
          {countries.length === 1 ? "country" : "countries"}
          {activeContinent !== "All" ? ` in ${activeContinent}` : ""}
          {searchQuery ? ` matching "${searchQuery}"` : ""}
        </span>
        {(searchQuery || activeContinent !== "All") && (
          <button
            type="button"
            onClick={() => {
              onSearchChange("");
              onContinentChange("All");
            }}
            className="font-semibold text-sky-700 hover:underline dark:text-sky-400 cursor-pointer"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Country Grid or Empty State */}
      {countries.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
            <Globe2 className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-bold text-[var(--text-primary)]">
            No countries match your search
          </h3>
          <p className="mt-1 max-w-sm text-sm text-[var(--text-secondary)]">
            Try searching by country name, capital city, language, or ISO code (like ET, JP, FR, or
            Addis Ababa).
          </p>
          <button
            type="button"
            onClick={() => {
              onSearchChange("");
              onContinentChange("All");
            }}
            className="mt-5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 cursor-pointer"
          >
            Show All {allCount} Countries
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {countries.map((country) => {
            const isSelected = country.slug === selectedSlug;
            return (
              <div
                key={country.cca2}
                role="button"
                tabIndex={0}
                onClick={() => onSelectCountry(country, true)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectCountry(country, true);
                  }
                }}
                aria-pressed={isSelected}
                className={`group relative flex flex-col overflow-hidden rounded-2xl border text-left transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? "border-sky-600 bg-[var(--bg-surface)] shadow-lg shadow-sky-900/10 ring-2 ring-sky-500/25 dark:border-sky-400"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xs hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:hover:border-slate-700"
                }`}
              >
                {/* Flag Header */}
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[var(--border-subtle)] bg-slate-100 dark:bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={country.flagUrl}
                    alt={`Flag of ${country.name}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />

                  <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2">
                    <span className="rounded-md bg-slate-950/65 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white backdrop-blur-xs">
                      {country.cca2}
                    </span>

                    {isSelected ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                        <Check className="h-3 w-3" />
                        Selected
                      </span>
                    ) : (
                      <Link
                        href={`/country/${country.slug}`}
                        onClick={(e) => e.stopPropagation()}
                        title={`Open ${country.name} profile`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-slate-900 opacity-90 shadow-sm transition hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </div>

                {/* Metadata Footer */}
                <div className="flex flex-1 flex-col justify-between gap-2 p-3.5">
                  <div>
                    <h3 className="truncate text-sm font-bold text-[var(--text-primary)]">
                      {country.name}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                      {country.capital[0]}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-[var(--border-subtle)]/70 pt-2 text-[11px]">
                    <span className="truncate font-medium text-[var(--text-secondary)]">
                      {country.continent}
                    </span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {formatPopulation(country.population)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
