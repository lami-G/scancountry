import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { SPOTLIGHT_PROFILES } from "./spotlight-profiles.mjs";

const require = createRequire(import.meta.url);
const worldCountries = require("world-countries");

const ROOT = process.cwd();
const OUT_DATA = path.join(ROOT, "src", "data", "countries.json");
const OUT_FLAGS_DIR = path.join(ROOT, "public", "flags");
const FLAGS_SRC_DIR = path.join(ROOT, "node_modules", "flag-icons", "flags", "4x3");

// Ensure 197 sovereign + broadly recognized states
const SELECTED = worldCountries.filter(
  (c) => c.independent === true || ["PS", "TW", "XK"].includes(c.cca2)
);

const WIKI_TITLE_MAP = {
  CG: "Republic of the Congo",
  CD: "Democratic Republic of the Congo",
  CI: "Ivory Coast",
  CV: "Cape Verde",
  CZ: "Czech Republic",
  FM: "Federated States of Micronesia",
  GE: "Georgia (country)",
  IE: "Republic of Ireland",
  KP: "North Korea",
  KR: "South Korea",
  MK: "North Macedonia",
  MM: "Myanmar",
  PS: "Palestine",
  ST: "São Tomé and Príncipe",
  SZ: "Eswatini",
  TL: "East Timor",
  TR: "Turkey",
  TW: "Taiwan",
  US: "United States",
  GB: "United Kingdom",
  VA: "Vatican City",
  XK: "Kosovo",
  BS: "The Bahamas",
  GM: "The Gambia",
  NL: "Netherlands",
  BN: "Brunei",
  LA: "Laos",
  MD: "Moldova",
  RU: "Russia",
  SY: "Syria",
  TZ: "Tanzania",
  VE: "Venezuela",
  VN: "Vietnam",
  BO: "Bolivia",
  IR: "Iran",
  CY: "Cyprus",
  KM: "Comoros",
  KN: "Saint Kitts and Nevis",
  LC: "Saint Lucia",
  VC: "Saint Vincent and the Grenadines",
  AG: "Antigua and Barbuda",
  TT: "Trinidad and Tobago",
  BA: "Bosnia and Herzegovina",
  CF: "Central African Republic",
  GQ: "Equatorial Guinea",
  GW: "Guinea-Bissau",
  PG: "Papua New Guinea",
  SB: "Solomon Islands",
  MH: "Marshall Islands",
  AE: "United Arab Emirates",
  DO: "Dominican Republic",
  ZA: "South Africa",
  SS: "South Sudan",
  SL: "Sierra Leone",
  LK: "Sri Lanka",
  SA: "Saudi Arabia",
  NZ: "New Zealand",
  CR: "Costa Rica",
  SV: "El Salvador"
};

// Verified fallback populations and capital coords for entities where World Bank may omit or null
const FALLBACK_STATS = {
  TW: { population: 23410000, capitalLat: 25.033, capitalLng: 121.5654 },
  VA: { population: 825, capitalLat: 41.9029, capitalLng: 12.4534 },
  XK: { population: 1586659, capitalLat: 42.6629, capitalLng: 21.1655 },
  PS: { population: 5483450, capitalLat: 31.9038, capitalLng: 35.2034 },
  KP: { population: 26418204, capitalLat: 39.0392, capitalLng: 125.7625 },
  ER: { population: 3535603, capitalLat: 15.3229, capitalLng: 38.9251 },
  LI: { population: 40015, capitalLat: 47.141, capitalLng: 9.5209 },
  MC: { population: 38631, capitalLat: 43.7384, capitalLng: 7.4246 },
  NR: { population: 11947, capitalLat: -0.5477, capitalLng: 166.9209 },
  SM: { population: 33977, capitalLat: 43.9424, capitalLng: 12.4578 },
  TV: { population: 10643, capitalLat: -8.5211, capitalLng: 179.1962 },
  AD: { population: 81938, capitalLat: 42.5063, capitalLng: 1.5218 },
  PW: { population: 17695, capitalLat: 7.5006, capitalLng: 134.6242 }
};

const SEARCH_ALIASES = {
  US: ["USA", "America", "United States of America"],
  GB: ["UK", "Britain", "Great Britain", "England"],
  AE: ["UAE", "Emirates"],
  CI: ["Ivory Coast", "Cote d'Ivoire"],
  CZ: ["Czech Republic"],
  SZ: ["Swaziland"],
  MK: ["Macedonia"],
  MM: ["Burma"],
  TR: ["Turkey", "Turkiye"],
  CV: ["Cape Verde"],
  TL: ["East Timor"],
  CD: ["Democratic Republic of the Congo", "DRC", "Congo-Kinshasa"],
  CG: ["Congo-Brazzaville", "Congo Republic"],
  KR: ["Republic of Korea", "ROK"],
  KP: ["DPRK"],
  NL: ["Holland"],
  VA: ["Holy See"],
  PS: ["State of Palestine"],
  FM: ["Federated States of Micronesia"],
  ET: ["Abyssinia", "Ityoppya"]
};

const NAMED_COLORS = {
  red: "#d62828",
  crimson: "#b91c1c",
  blue: "#1d4ed8",
  navy: "#1e3a8a",
  green: "#15803d",
  yellow: "#eab308",
  gold: "#d97706",
  orange: "#ea580c",
  purple: "#7e22ce",
  teal: "#0d9488"
};

function slugify(str) {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function mapContinent(c) {
  if (c.region === "Americas") {
    return c.subregion === "South America" ? "South America" : "North America";
  }
  return c.region;
}

function normalizeHex(hex) {
  let h = hex.trim().toLowerCase();
  if (!h.startsWith("#")) return null;
  if (h.length === 4) {
    h = "#" + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
  }
  if (!/^#[0-9a-f]{6}$/.test(h)) return null;
  return h;
}

function hexLuminance(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function hexSaturation(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return 0;
  const l = (max + min) / 2;
  return (max - min) / (1 - Math.abs(2 * l - 1));
}

function extractFlagPalette(svgText) {
  const counts = new Map();
  const matches = svgText.matchAll(/(?:fill|stroke)\s*[:=]\s*["']?([^"';\s>]+)/gi);
  for (const m of matches) {
    const raw = m[1].trim().toLowerCase();
    if (raw === "none" || raw === "transparent" || raw.startsWith("url(")) continue;
    let hex = normalizeHex(raw);
    if (!hex && NAMED_COLORS[raw]) hex = NAMED_COLORS[raw];
    if (!hex) continue;
    const lum = hexLuminance(hex);
    const sat = hexSaturation(hex);
    // Filter out near-white and pure black when richer colors exist
    if (lum > 0.94 || lum < 0.06 || sat < 0.12) continue;
    counts.set(hex, (counts.get(hex) || 0) + 1);
  }
  const ranked = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([hex]) => hex);

  // Deduplicate very close colors
  const distinct = [];
  for (const c of ranked) {
    const tooClose = distinct.some((d) => {
      const dr = Math.abs(parseInt(c.slice(1, 3), 16) - parseInt(d.slice(1, 3), 16));
      const dg = Math.abs(parseInt(c.slice(3, 5), 16) - parseInt(d.slice(3, 5), 16));
      const db = Math.abs(parseInt(c.slice(5, 7), 16) - parseInt(d.slice(5, 7), 16));
      return dr + dg + db < 48;
    });
    if (!tooClose) distinct.push(c);
  }

  const primary = distinct[0] || "#1d4ed8";
  const secondary = distinct[1] || primary;
  const accent = distinct[2] || secondary;
  return { primary, secondary, accent };
}

function cleanWikiText(raw) {
  if (!raw) return "";
  return raw
    .replace(/\((?:[^()]*?(?:listen|ⓘ|pronunciation|\/[^/]+\/|\[[^\]]*[ˈˌːəɔɛɪʊʃʒθðŋ][^\]]*\])[^()]*)\)/gi, "")
    .replace(/\(\s*(?:[a-z]+-[A-Z]{2,}[a-z-]*|\s*[,;:]\s*[^()]*)\)/g, "")
    .replace(/\(\s*[,;:\s]*\)/g, "")
    .replace(/\[[^\]]*[ˈˌːəɔɛɪʊʃʒθðŋ][^\]]*\]/g, "")
    .replace(/\[\d+\]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
}

function splitSentences(text) {
  // Split cleanly while avoiding breaks on common abbreviations like U.S., St., Dr., km2
  const protectedText = text
    .replace(/\b(U\.S\.A?|U\.K|St|Dr|Mr|Mrs|Ms|Mt|e\.g|i\.e|ca|approx|no)\./g, "$1§")
    .replace(/(\d)\.(\d)/g, "$1§$2");
  const rawParts = protectedText.match(/[^.!?]+[.!?]+(?:\s|$)/g) || [protectedText];
  return rawParts
    .map((s) => s.replace(/§/g, ".").trim())
    .filter((s) => s.length >= 28 && !/^coordinates:/i.test(s));
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": "AtlasQR/1.0 (https://github.com/atlasqr)" }
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function main() {
  fs.mkdirSync(path.dirname(OUT_DATA), { recursive: true });
  fs.mkdirSync(OUT_FLAGS_DIR, { recursive: true });

  console.log(`Building dataset for ${SELECTED.length} countries...`);

  // 1. Fetch World Bank population & country metadata
  const [wbPopRes, wbMetaRes] = await Promise.all([
    fetchJson("https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&per_page=350&mrv=1"),
    fetchJson("https://api.worldbank.org/v2/country?format=json&per_page=350")
  ]);

  const popByIso2 = new Map();
  for (const row of wbPopRes[1] || []) {
    if (row?.country?.id && row.value != null) {
      popByIso2.set(row.country.id.toUpperCase(), {
        population: Math.round(row.value),
        year: Number(row.date) || 2025
      });
    }
  }

  const coordsByIso2 = new Map();
  for (const row of wbMetaRes[1] || []) {
    if (row?.iso2Code && row.latitude && row.longitude) {
      const lat = Number(row.latitude);
      const lng = Number(row.longitude);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        coordsByIso2.set(row.iso2Code.toUpperCase(), { lat, lng });
      }
    }
  }

  // 2. Fetch Wikipedia lead extracts in batches of 18
  const wikiTitles = SELECTED.map((c) => WIKI_TITLE_MAP[c.cca2] || c.name.common);
  const wikiByTitle = new Map();
  const batchSize = 18;
  for (let i = 0; i < wikiTitles.length; i += batchSize) {
    const batch = wikiTitles.slice(i, i + batchSize);
    const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&exintro=1&explaintext=1&redirects=1&titles=${encodeURIComponent(
      batch.join("|")
    )}`;
    const data = await fetchJson(url);
    const normalizedMap = new Map();
    for (const n of data.query?.normalized || []) normalizedMap.set(n.from, n.to);
    const redirectMap = new Map();
    for (const r of data.query?.redirects || []) redirectMap.set(r.from, r.to);

    const pagesByTitle = new Map();
    for (const page of Object.values(data.query?.pages || {})) {
      if (page?.title && page?.extract) {
        pagesByTitle.set(page.title, page.extract);
      }
    }

    for (const originalTitle of batch) {
      const t1 = normalizedMap.get(originalTitle) || originalTitle;
      const t2 = redirectMap.get(t1) || t1;
      const extract = pagesByTitle.get(t2) || pagesByTitle.get(t1) || pagesByTitle.get(originalTitle);
      if (extract) wikiByTitle.set(originalTitle, extract);
    }
  }

  // Build cca3 lookup for neighbor names/slugs
  const byCca3 = new Map();
  for (const c of SELECTED) {
    byCca3.set(c.cca3, {
      cca2: c.cca2,
      name: c.name.common,
      slug: slugify(c.name.common)
    });
  }

  const countries = [];
  const missingWiki = [];
  const missingPop = [];
  const slugSet = new Set();

  for (const c of SELECTED) {
    const cca2 = c.cca2;
    const slug = slugify(c.name.common);
    if (slugSet.has(slug)) {
      throw new Error(`Duplicate slug detected: ${slug}`);
    }
    slugSet.add(slug);

    // Copy flag SVG and extract palette
    const flagSrc = path.join(FLAGS_SRC_DIR, `${cca2.toLowerCase()}.svg`);
    const flagDest = path.join(OUT_FLAGS_DIR, `${cca2.toLowerCase()}.svg`);
    if (!fs.existsSync(flagSrc)) {
      throw new Error(`Missing flag SVG for ${cca2}`);
    }
    const svgText = fs.readFileSync(flagSrc, "utf8");
    fs.writeFileSync(flagDest, svgText, "utf8");
    const palette = extractFlagPalette(svgText);

    // Population & Capital coords
    const wbPop = popByIso2.get(cca2);
    const fallback = FALLBACK_STATS[cca2];
    const population = wbPop?.population ?? fallback?.population ?? null;
    const populationYear = wbPop?.year ?? 2024;
    if (!population) missingPop.push(c.name.common);

    const wbCoord = coordsByIso2.get(cca2);
    const capitalLat = wbCoord?.lat ?? fallback?.capitalLat ?? c.latlng[0];
    const capitalLng = wbCoord?.lng ?? fallback?.capitalLng ?? c.latlng[1];

    // Currencies
    const currencyEntries = Object.entries(c.currencies || {});
    const currencies =
      currencyEntries.length > 0
        ? currencyEntries.map(([code, val]) => ({
            code,
            name: val.name,
            symbol: val.symbol || code
          }))
        : cca2 === "FM"
        ? [{ code: "USD", name: "United States dollar", symbol: "$" }]
        : [];

    // Languages
    const languages = Object.values(c.languages || {});

    // Native name
    const nativeEntries = Object.values(c.name.native || {});
    const nativeName = nativeEntries[0]?.common || c.name.common;

    // Calling code
    const iddRoot = c.idd?.root || "";
    const iddSuffix = c.idd?.suffixes?.length === 1 ? c.idd.suffixes[0] : "";
    const callingCode = iddRoot ? `${iddRoot}${iddSuffix}` : "";

    // Description & Interesting Facts
    const wikiTitle = WIKI_TITLE_MAP[cca2] || c.name.common;
    const rawExtract = wikiByTitle.get(wikiTitle);
    const spotlight = SPOTLIGHT_PROFILES[cca2];

    let description = "";
    let facts = [];
    let tagline = "";

    if (spotlight) {
      tagline = spotlight.tagline;
      description = spotlight.description;
      facts = spotlight.facts;
    } else if (rawExtract) {
      const cleaned = cleanWikiText(rawExtract);
      const sentences = splitSentences(cleaned);
      if (sentences.length < 2) missingWiki.push(c.name.common);

      // First 2-3 sentences for concise engaging description (aiming ~240-420 chars)
      let descParts = [];
      let totalLen = 0;
      for (let idx = 0; idx < Math.min(3, sentences.length); idx++) {
        if (idx >= 2 && totalLen > 240) break;
        descParts.push(sentences[idx]);
        totalLen += sentences[idx].length;
      }
      description = descParts.join(" ");

      // Pick up to 4 distinct remaining sentences from Wikipedia lead for verified facts
      const candidateFacts = sentences.slice(descParts.length).filter((s) => s.length >= 40 && s.length <= 320);
      facts = candidateFacts.slice(0, 4);

      // If Wikipedia lead had fewer remaining sentences, supplement with verified geographic/cultural facts from world-countries
      const supplementFacts = [];
      const neighborNames = (c.borders || [])
        .map((code) => byCca3.get(code)?.name)
        .filter(Boolean);

      if (c.landlocked && neighborNames.length > 0) {
        supplementFacts.push(
          `${c.name.common} is a landlocked nation bordered by ${neighborNames.length} neighboring ${
            neighborNames.length === 1 ? "country" : "countries"
          }: ${neighborNames.join(", ")}.`
        );
      } else if (!c.landlocked && neighborNames.length === 0) {
        supplementFacts.push(
          `${c.name.common} is an island nation with no land borders, covering ${c.area.toLocaleString("en-US")} km² of territory.`
        );
      } else if (neighborNames.length > 0) {
        supplementFacts.push(
          `${c.name.common} shares land borders with ${neighborNames.join(", ")} across an area of ${c.area.toLocaleString(
            "en-US"
          )} km².`
        );
      }
      if (languages.length > 1) {
        supplementFacts.push(
          `Linguistically diverse, ${c.name.common} recognizes ${languages.length} primary languages: ${languages.join(", ")}.`
        );
      }
      if (currencies[0]) {
        supplementFacts.push(
          `The official national currency is the ${currencies[0].name} (${currencies[0].code}), centered around the capital city of ${c.capital[0]}.`
        );
      }

      for (const sf of supplementFacts) {
        if (facts.length >= 4) break;
        if (!facts.some((f) => f.includes(sf.slice(0, 24)))) facts.push(sf);
      }

      tagline = `${c.subregion || mapContinent(c)} • Capital: ${c.capital[0]}`;
    } else {
      missingWiki.push(c.name.common);
    }

    const continent = mapContinent(c);
    const borders = (c.borders || [])
      .map((code) => byCca3.get(code))
      .filter(Boolean);

    const searchTerms = Array.from(
      new Set([
        c.name.common,
        c.name.official,
        nativeName,
        c.capital[0],
        continent,
        c.subregion,
        cca2,
        c.cca3,
        ...(SEARCH_ALIASES[cca2] || []),
        ...languages
      ])
    ).filter(Boolean);

    countries.push({
      slug,
      cca2,
      cca3: c.cca3,
      ccn3: c.ccn3 || "",
      name: c.name.common,
      officialName: c.name.official,
      nativeName,
      tagline,
      description,
      facts,
      capital: c.capital,
      capitalCoords: [capitalLng, capitalLat],
      coords: [c.latlng[1], c.latlng[0]], // [lng, lat]
      continent,
      subregion: c.subregion || continent,
      languages,
      currencies,
      population,
      populationYear,
      areaKm2: Math.round(c.area),
      landlocked: Boolean(c.landlocked),
      borders,
      callingCode,
      tld: c.tld?.[0] || "",
      flagUrl: `/flags/${cca2.toLowerCase()}.svg`,
      palette,
      searchTerms
    });
  }

  countries.sort((a, b) => a.name.localeCompare(b.name));
  fs.writeFileSync(OUT_DATA, JSON.stringify(countries, null, 2), "utf8");

  console.log(`Saved ${countries.length} countries to ${OUT_DATA}`);
  console.log(`Copied ${countries.length} SVG flags to ${OUT_FLAGS_DIR}`);
  if (missingWiki.length) console.warn("Missing/short Wikipedia entries:", missingWiki);
  if (missingPop.length) console.warn("Missing populations:", missingPop);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
