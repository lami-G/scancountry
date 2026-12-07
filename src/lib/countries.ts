import countriesData from "@/data/countries.json";
import type { Continent, CountryRecord } from "@/types/country";

export const ALL_COUNTRIES = countriesData as CountryRecord[];

export const CONTINENTS: Continent[] = [
  "Africa",
  "Europe",
  "Asia",
  "North America",
  "South America",
  "Oceania",
];

const BY_SLUG = new Map<string, CountryRecord>();
const BY_CCA2 = new Map<string, CountryRecord>();
const BY_CCA3 = new Map<string, CountryRecord>();

for (const c of ALL_COUNTRIES) {
  BY_SLUG.set(c.slug, c);
  BY_CCA2.set(c.cca2.toLowerCase(), c);
  BY_CCA3.set(c.cca3.toLowerCase(), c);
}

export function getCountryBySlugOrCode(param: string): CountryRecord | undefined {
  const key = decodeURIComponent(param).trim().toLowerCase();
  return BY_SLUG.get(key) ?? BY_CCA2.get(key) ?? BY_CCA3.get(key);
}

export function formatPopulation(pop: number): string {
  if (pop >= 1_000_000_000) {
    return `${(pop / 1_000_000_000).toFixed(2)}B`;
  }
  if (pop >= 1_000_000) {
    return `${(pop / 1_000_000).toFixed(pop >= 100_000_000 ? 1 : 2)}M`;
  }
  if (pop >= 10_000) {
    return `${Math.round(pop / 1_000).toLocaleString("en-US")}K`;
  }
  return pop.toLocaleString("en-US");
}

export function formatExactPopulation(pop: number): string {
  return pop.toLocaleString("en-US");
}

export function formatArea(areaKm2: number): string {
  return `${areaKm2.toLocaleString("en-US")} km²`;
}

export function formatCoordinates(coords: [number, number]): string {
  const [lng, lat] = coords;
  const latDir = lat >= 0 ? "N" : "S";
  const lngDir = lng >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(2)}° ${latDir}, ${Math.abs(lng).toFixed(2)}° ${lngDir}`;
}

export function getHemisphereSummary(coords: [number, number]): string {
  const [lng, lat] = coords;
  const ns = lat >= 0 ? "Northern" : "Southern";
  const ew = lng >= 0 ? "Eastern" : "Western";
  return `${ns} & ${ew} Hemispheres`;
}

export function getContrastTextColor(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#ffffff";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? "#0f172a" : "#ffffff";
}
