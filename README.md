# AtlasQR — Country-Based QR Code Generator

Discover 197 countries worldwide with scannable QR codes and rich, cartographically accurate country profiles.

## Features

- **Global Country Explorer (197 Nations):** Instant search by name, official/native name, capital, language, or ISO code, with continent filters (`Africa`, `Europe`, `Asia`, `North America`, `South America`, `Oceania`) and sorting (`A–Z`, `Population`, `Area`).
- **Live QR Code Studio:** Generates permanent, camera-scannable QR codes pointing directly to each country's `/country/[slug]` profile URL, with **Standard Matrix (`ECC-M`)** and **Flag Emblem (`ECC-H`)** styles, **Download PNG** (1200×1200 px), **Download SVG**, **Copy Link**, **Web Share**, and a local Wi-Fi LAN helper for smartphone testing.
- **Rich Digital Country Profiles (`/country/[slug]`):** Displays crisp vector flags, country-palette-inspired gradients, demographics (World Bank population, official currency, languages, capital, area, coordinates, dialing code, TLD), cultural/historical facts, neighboring country links, and an in-page QR download modal.
- **Accurate Cartographic Maps:** Server-rendered SVG country silhouettes and neighboring borders using Natural Earth `1:50m` TopoJSON (`AzimuthalEqualArea` projection with `Mainland Focus` / `All Territories` switching for multi-territory countries) plus an orbital `geoOrthographic` globe locator (`1:110m`).
- **Light & Dark Theme:** Zero-flash theme toggle with self-hosted `Plus Jakarta Sans`, `Newsreader`, and `JetBrains Mono` fonts.

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + Lucide Icons
- **QR Engine:** `qrcode`
- **Cartography & Country Data:** `d3-geo`, `topojson-client`, `world-atlas`, `world-countries`, `flag-icons`

## Getting Started

```bash
pnpm install
pnpm dev
```

Build and run in production:

```bash
pnpm build
pnpm start
```

Regenerate verified country metadata and flag assets (optional):

```bash
node scripts/build-country-data.mjs
```
