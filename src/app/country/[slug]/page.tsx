import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  Compass,
  Globe,
  Languages,
  MapPin,
  Maximize2,
  Phone,
  Sparkles,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CountryMapPanel } from "@/components/CountryMapPanel";
import { ProfileQrActions } from "@/components/ProfileQrActions";
import {
  ALL_COUNTRIES,
  formatArea,
  formatCoordinates,
  formatExactPopulation,
  formatPopulation,
  getContrastTextColor,
  getCountryBySlugOrCode,
  getHemisphereSummary,
} from "@/lib/countries";
import { buildCountryMapBundle } from "@/lib/geo";

interface CountryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return ALL_COUNTRIES.map((country) => ({ slug: country.slug }));
}

export async function generateMetadata({ params }: CountryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const country = getCountryBySlugOrCode(slug);
  if (!country) {
    return { title: "Country Not Found" };
  }

  return {
    title: `${country.name} — Country Profile`,
    description: `${country.tagline}. Capital: ${country.capital.join(", ")}. ${country.description}`,
  };
}

export default async function CountryProfilePage({ params }: CountryPageProps) {
  const { slug } = await params;
  const country = getCountryBySlugOrCode(slug);

  if (!country) {
    notFound();
  }

  // Canonicalize ISO code links (e.g. /country/ET -> /country/ethiopia)
  if (slug !== country.slug) {
    redirect(`/country/${country.slug}`);
  }

  const maps = buildCountryMapBundle(country);
  const currentIdx = ALL_COUNTRIES.findIndex((c) => c.slug === country.slug);
  const prevCountry =
    ALL_COUNTRIES[(currentIdx - 1 + ALL_COUNTRIES.length) % ALL_COUNTRIES.length];
  const nextCountry = ALL_COUNTRIES[(currentIdx + 1) % ALL_COUNTRIES.length];

  // Resolve border countries with full metadata (including flagUrl)
  const borderCountries = country.borders
    .map((b) => ALL_COUNTRIES.find((c) => c.cca2 === b.cca2))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  // If island nation with no land borders, offer regional peers
  const regionalPeers =
    borderCountries.length === 0
      ? ALL_COUNTRIES.filter(
          (c) => c.subregion === country.subregion && c.slug !== country.slug
        ).slice(0, 4)
      : [];

  const badgeTextColor = getContrastTextColor(country.palette.primary);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar showQuickJump={false} />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-3 pt-5 pb-16 sm:space-y-10 sm:px-6 sm:pt-6 lg:px-8">
        {/* Top Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Country Directory & QR Studio
          </Link>
          <span className="font-mono text-[var(--text-secondary)]">
            {country.continent} / {country.subregion}
          </span>
        </div>

        {/* Hero Identity Card Inspired by Country Palette */}
        <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl shadow-slate-900/5 dark:shadow-black/30">
          {/* Flag Palette Top Ribbon */}
          <div
            className="h-2 w-full"
            style={{
              background: `linear-gradient(90deg, ${country.palette.primary}, ${country.palette.secondary}, ${country.palette.accent})`,
            }}
          />

          {/* Atmospheric Country Identity Glows */}
          <div
            className="pointer-events-none absolute -top-28 -right-24 h-96 w-96 rounded-full opacity-20 blur-3xl"
            style={{ backgroundColor: country.palette.primary }}
          />
          <div
            className="pointer-events-none absolute -bottom-28 -left-24 h-80 w-80 rounded-full opacity-15 blur-3xl"
            style={{ backgroundColor: country.palette.secondary }}
          />

          <div className="relative grid grid-cols-1 gap-6 p-4 sm:gap-8 sm:p-10 lg:grid-cols-12 lg:items-center">
            {/* Large Prominent Official Flag */}
            <div className="min-w-0 lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-slate-100 shadow-lg dark:bg-slate-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={country.flagUrl}
                  alt={`Official national flag of ${country.name}`}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="mt-3 flex items-center justify-between px-1 text-xs text-[var(--text-secondary)]">
                <span>Official Flag of {country.name}</span>
                <span className="font-mono font-semibold">
                  {country.cca2} · {country.cca3}
                </span>
              </div>
            </div>

            {/* Editorial Title, Native Name, Introduction & Actions */}
            <div className="min-w-0 space-y-5 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shadow-2xs"
                  style={{
                    backgroundColor: country.palette.primary,
                    color: badgeTextColor,
                  }}
                >
                  <Globe className="h-3.5 w-3.5" />
                  {country.continent}
                </span>
                <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]">
                  {country.subregion}
                </span>
                {country.nativeName !== country.name && (
                  <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 text-xs font-medium text-[var(--text-primary)]">
                    {country.nativeName}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <h1 className="break-words text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
                  {country.name}
                </h1>
                <p className="break-words font-serif text-base italic text-[var(--text-secondary)] sm:text-xl">
                  {country.officialName}
                </p>
              </div>

              <p className="text-base leading-relaxed text-[var(--text-secondary)] sm:text-[17px]">
                {country.description}
              </p>

              <ProfileQrActions country={country} />
            </div>
          </div>
        </section>

        {/* Key Country Statistics Grid */}
        <section aria-label="Country Statistics" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          <div className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-2xs sm:p-5">
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              <Building2 className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              Capital City
            </div>
            <p className="mt-2 text-xl font-bold text-[var(--text-primary)]">
              {country.capital.join(", ")}
            </p>
            <p className="mt-1 font-mono text-xs text-[var(--text-secondary)]">
              {formatCoordinates(country.capitalCoords)}
            </p>
          </div>

          <div className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-2xs sm:p-5">
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              <Users className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Population
            </div>
            <p className="mt-2 text-xl font-bold text-[var(--text-primary)]">
              {formatPopulation(country.population)}
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {formatExactPopulation(country.population)} ({country.populationYear} est.)
            </p>
          </div>

          <div className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-2xs sm:p-5">
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              <Banknote className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              National Currency
            </div>
            <p className="mt-2 break-words text-xl font-bold text-[var(--text-primary)]">
              {country.currencies.map((c) => c.name).join(", ") || "—"}
            </p>
            <p className="mt-1 break-words font-mono text-xs text-[var(--text-secondary)]">
              {country.currencies.map((c) => `${c.code} (${c.symbol})`).join(" · ")}
            </p>
          </div>

          <div className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-2xs sm:p-5">
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              <Languages className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Official Language{country.languages.length > 1 ? "s" : ""}
            </div>
            <p className="mt-2 break-words text-lg font-bold leading-snug text-[var(--text-primary)]">
              {country.languages.join(", ")}
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {country.languages.length} recognized{" "}
              {country.languages.length === 1 ? "language" : "languages"}
            </p>
          </div>

          <div className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-2xs sm:p-5">
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              <Compass className="h-4 w-4 text-rose-600 dark:text-rose-400" />
              Continent & Region
            </div>
            <p className="mt-2 text-xl font-bold text-[var(--text-primary)]">
              {country.continent}
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">{country.subregion}</p>
          </div>

          <div className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-2xs sm:p-5">
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              <Maximize2 className="h-4 w-4 text-teal-600 dark:text-teal-400" />
              Territory & Codes
            </div>
            <p className="mt-2 text-xl font-bold text-[var(--text-primary)]">
              {formatArea(country.areaKm2)}
            </p>
            <p className="mt-1 flex flex-wrap items-center gap-3 font-mono text-xs text-[var(--text-secondary)]">
              {country.callingCode && (
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  {country.callingCode}
                </span>
              )}
              {country.tld && <span>TLD: {country.tld}</span>}
            </p>
          </div>
        </section>

        {/* Dedicated Geographical Silhouette & Global Locator Maps */}
        <section aria-label="Country Map and Global Location" className="space-y-4">
          <CountryMapPanel country={country} maps={maps} />
        </section>

        {/* Interesting Cultural & Geographical Facts + Borders */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interesting Facts */}
          <section
            aria-label="Interesting Facts"
            className="min-w-0 space-y-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm sm:p-8 lg:col-span-8"
          >
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: country.palette.primary,
                  color: badgeTextColor,
                }}
              >
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">
                  Notable Heritage & Facts
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Cultural, historical, and geographical highlights of {country.name}
                </p>
              </div>
            </div>

            <div className="grid gap-3.5 pt-2 sm:grid-cols-2">
              {country.facts.map((fact, index) => (
                <article
                  key={index}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 p-4 transition hover:bg-[var(--bg-subtle)]"
                >
                  <span
                    className="inline-flex h-6 w-6 items-center justify-center rounded-lg font-mono text-xs font-bold"
                    style={{
                      backgroundColor: country.palette.primary,
                      color: badgeTextColor,
                    }}
                  >
                    0{index + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-[var(--text-primary)]">{fact}</p>
                </article>
              ))}
            </div>
          </section>

          {/* Geographical Neighbors & Location Context */}
          <section
            aria-label="Location and Neighboring Countries"
            className="flex min-w-0 flex-col justify-between space-y-5 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm sm:p-8 lg:col-span-4"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-sky-600 dark:text-sky-400">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-[var(--text-primary)]">
                    {borderCountries.length > 0 ? "Bordering Nations" : "Regional Neighbors"}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {getHemisphereSummary(country.coords)}
                  </p>
                </div>
              </div>

              {borderCountries.length > 0 ? (
                <div className="grid grid-cols-1 gap-2">
                  {borderCountries.map((neighbor) => (
                    <Link
                      key={neighbor.cca2}
                      href={`/country/${neighbor.slug}`}
                      className="group flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 px-3 py-2 transition hover:border-sky-500 hover:bg-[var(--bg-subtle)]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={neighbor.flagUrl}
                          alt=""
                          className="h-4.5 w-6 rounded-xs border border-black/10 object-cover shrink-0"
                        />
                        <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                          {neighbor.name}
                        </span>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)] transition-transform group-hover:translate-x-0.5 group-hover:text-sky-600" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {country.name} is an island nation with no terrestrial borders. Explore nearby
                    countries in {country.subregion}:
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {regionalPeers.map((peer) => (
                      <Link
                        key={peer.cca2}
                        href={`/country/${peer.slug}`}
                        className="group flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 px-3 py-2 transition hover:border-sky-500 hover:bg-[var(--bg-subtle)]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={peer.flagUrl}
                            alt=""
                            className="h-4.5 w-6 rounded-xs border border-black/10 object-cover shrink-0"
                          />
                          <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                            {peer.name}
                          </span>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)] transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)]"
            >
              Generate Another Country QR
            </Link>
          </section>
        </div>

        {/* Previous / Next Alphabetical Country Navigation */}
        <nav
          aria-label="Browse neighboring entries"
          className="flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-8 sm:flex-row sm:items-center sm:justify-between"
        >
          <Link
            href={`/country/${prevCountry.slug}`}
            className="inline-flex min-w-0 items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 transition hover:border-slate-400"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={prevCountry.flagUrl}
              alt=""
              className="h-5 w-7 shrink-0 rounded-xs border border-black/10 object-cover"
            />
            <div className="min-w-0 text-left">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Previous
              </p>
              <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                {prevCountry.name}
              </p>
            </div>
          </Link>

          <Link
            href={`/country/${nextCountry.slug}`}
            className="inline-flex min-w-0 items-center justify-end gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 transition hover:border-slate-400"
          >
            <div className="min-w-0 text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Next
              </p>
              <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                {nextCountry.name}
              </p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={nextCountry.flagUrl}
              alt=""
              className="h-5 w-7 shrink-0 rounded-xs border border-black/10 object-cover"
            />
            <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
          </Link>
        </nav>
      </main>

      <Footer />
    </div>
  );
}
