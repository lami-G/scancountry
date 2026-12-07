"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUp, Compass, QrCode, Search, Sparkles, X } from "lucide-react";
import type { Continent, CountryRecord } from "@/types/country";
import { CONTINENTS } from "@/lib/countries";
import { QrGeneratorCard } from "./QrGeneratorCard";
import { CountryExplorer, type SortMode } from "./CountryExplorer";

const FEATURED_SLUGS = ["ethiopia", "japan", "france", "brazil", "egypt", "iceland"];

interface CountryStudioProps {
  countries: CountryRecord[];
}

export function CountryStudio({ countries }: CountryStudioProps) {
  const defaultCountry = useMemo(
    () => countries.find((c) => c.slug === "ethiopia") || countries[0],
    [countries]
  );

  const searchParams = useSearchParams();
  const [manualSlug, setManualSlug] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const paramSlug = useMemo(() => {
    const param = searchParams.get("country");
    if (!param) return null;
    const match = countries.find(
      (c) => c.slug === param.toLowerCase() || c.cca2.toLowerCase() === param.toLowerCase()
    );
    return match ? match.slug : null;
  }, [searchParams, countries]);

  const selectedSlug = manualSlug ?? paramSlug ?? defaultCountry.slug;
  const [activeContinent, setActiveContinent] = useState<Continent | "All">("All");
  const [sortMode, setSortMode] = useState<SortMode>("name");
  const [showFloatingJump, setShowFloatingJump] = useState(false);

  useEffect(() => {
    const el = document.getElementById("generator");
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowFloatingJump(!entry.isIntersecting);
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const selectedCountry = useMemo(
    () => countries.find((c) => c.slug === selectedSlug) || defaultCountry,
    [countries, selectedSlug, defaultCountry]
  );

  const featuredCountries = useMemo(
    () =>
      FEATURED_SLUGS.map((slug) => countries.find((c) => c.slug === slug)).filter(
        Boolean
      ) as CountryRecord[],
    [countries]
  );

  const continentCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cont of CONTINENTS) counts[cont] = 0;
    for (const c of countries) counts[c.continent] = (counts[c.continent] || 0) + 1;
    return counts;
  }, [countries]);

  const filteredCountries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = countries.filter((c) => {
      if (activeContinent !== "All" && c.continent !== activeContinent) return false;
      if (!q) return true;
      return c.searchTerms.some((term) => term.toLowerCase().includes(q));
    });

    return [...list].sort((a, b) => {
      if (sortMode === "population") return b.population - a.population;
      if (sortMode === "area") return b.areaKm2 - a.areaKm2;
      return a.name.localeCompare(b.name);
    });
  }, [countries, activeContinent, searchQuery, sortMode]);

  const handleSelectCountry = (country: CountryRecord, scrollToGenerator = false) => {
    setManualSlug(country.slug);
    if (scrollToGenerator && typeof document !== "undefined") {
      const targetId = window.innerWidth < 1024 ? "qr-preview" : "generator";
      const el = document.getElementById(targetId) || document.getElementById("generator");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  // Hero instant autocomplete quick suggestions (max 6)
  const quickSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return countries
      .filter((c) => c.searchTerms.some((t) => t.toLowerCase().includes(q)))
      .slice(0, 6);
  }, [countries, searchQuery]);

  return (
    <div className="min-w-0 space-y-10 sm:space-y-16">
      {/* Hero Section */}
      <section className="relative min-w-0 overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-8 shadow-sm sm:px-10 sm:py-14">
        <div className="atlas-grid-bg pointer-events-none absolute inset-0 opacity-75" />
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full opacity-20 blur-3xl transition-colors duration-700"
          style={{ backgroundColor: selectedCountry.palette.primary }}
        />

        <div className="relative mx-auto max-w-4xl space-y-6 text-center">
          <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 px-3.5 py-1.5 text-[11px] font-semibold text-[var(--text-secondary)] shadow-2xs sm:text-xs">
            <Compass className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
            <span>197 Sovereign & Recognized Nations • PNG & SVG Export</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
            One Scan.{" "}
            <span className="font-serif font-medium italic text-sky-700 dark:text-sky-400">
              Discover a Country.
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            Select any country around the world to generate a permanent, scannable QR code. Download
            it in high-resolution PNG or vector SVG, and open an interactive digital profile
            featuring accurate maps, flags, and cultural heritage.
          </p>

          {/* Prominent Hero Country Search Bar */}
          <div className="relative mx-auto max-w-xl text-left">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-4 h-5 w-5 text-[var(--text-secondary)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any country, capital, or language (e.g., Ethiopia, Tokyo)..."
                aria-label="Search countries"
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-3.5 pr-11 pl-12 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] shadow-md outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-500/15 sm:text-base"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Instant Search Dropdown */}
            {quickSuggestions.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                {quickSuggestions.map((c) => (
                  <button
                    key={c.cca2}
                    type="button"
                    onClick={() => handleSelectCountry(c, true)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      c.slug === selectedCountry.slug
                        ? "border-sky-600 bg-sky-600 text-white"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-sky-500"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.flagUrl}
                      alt=""
                      className="h-3.5 w-5 rounded-xs border border-black/10 object-cover"
                    />
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick-pick Featured Destinations */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)]">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Featured:
            </span>
            {featuredCountries.map((country) => {
              const active = country.slug === selectedCountry.slug;
              return (
                <button
                  key={country.cca2}
                  type="button"
                  onClick={() => handleSelectCountry(country, true)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white dark:border-sky-500 dark:bg-sky-500 dark:text-slate-950"
                      : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-slate-400 hover:text-[var(--text-primary)]"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={country.flagUrl}
                    alt=""
                    className="h-3 w-4 rounded-[2px] object-cover"
                  />
                  <span>{country.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live QR Code Generator Section */}
      <QrGeneratorCard country={selectedCountry} />

      {/* Country Explorer Grid */}
      <CountryExplorer
        countries={filteredCountries}
        allCount={countries.length}
        continentCounts={continentCounts}
        selectedSlug={selectedCountry.slug}
        searchQuery={searchQuery}
        activeContinent={activeContinent}
        sortMode={sortMode}
        onSearchChange={setSearchQuery}
        onContinentChange={setActiveContinent}
        onSortChange={setSortMode}
        onSelectCountry={handleSelectCountry}
      />

      {/* Mobile/Scroll Quick Jump Bar (only visible when scrolled past QR Studio) */}
      {showFloatingJump && (
        <div className="fixed right-3 bottom-3 z-30 sm:right-6 sm:bottom-6 md:right-8 md:bottom-8">
          <a
            href="#qr-preview"
            className="inline-flex max-w-[calc(100vw-1.5rem)] items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-slate-900/95 px-3.5 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur-md transition hover:scale-105 dark:bg-sky-500/95 dark:text-slate-950 sm:px-4 sm:py-2.5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selectedCountry.flagUrl}
              alt=""
              className="h-3.5 w-5 shrink-0 rounded-xs border border-white/20 object-cover"
            />
            <QrCode className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{selectedCountry.name} QR</span>
            <ArrowUp className="h-3.5 w-3.5 shrink-0" />
          </a>
        </div>
      )}
    </div>
  );
}
