"use client";

import { useState } from "react";
import { Compass, Globe2, Layers, MapPin } from "lucide-react";
import type { CountryMapBundle, CountryRecord } from "@/types/country";
import { formatCoordinates, getContrastTextColor, getHemisphereSummary } from "@/lib/countries";

interface CountryMapPanelProps {
  country: CountryRecord;
  maps: CountryMapBundle;
}

export function CountryMapPanel({ country, maps }: CountryMapPanelProps) {
  const [viewMode, setViewMode] = useState<"primary" | "full">("primary");
  const activeMap = viewMode === "full" && maps.fullExtent ? maps.fullExtent : maps.primary;

  // Compute safe label anchor for capital point so it stays inside SVG viewBox
  const capX = activeMap.capitalPoint?.[0] ?? 320;
  const capY = activeMap.capitalPoint?.[1] ?? 230;
  const labelOnLeft = capX > activeMap.width * 0.68;
  const labelBelow = capY < 56;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Primary Cartographic Silhouette & Context Map */}
      <div className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl shadow-2xs"
              style={{
                backgroundColor: country.palette.primary,
                color: getContrastTextColor(country.palette.primary),
              }}
            >
              <Layers className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Geographic Silhouette & Borders
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Natural Earth 1:50m Azimuthal Equal-Area Projection
              </p>
            </div>
          </div>

          {maps.fullExtent && (
            <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1 text-xs">
              <button
                type="button"
                onClick={() => setViewMode("primary")}
                className={`rounded-lg px-2.5 py-1 font-semibold transition cursor-pointer ${
                  viewMode === "primary"
                    ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Mainland Focus
              </button>
              <button
                type="button"
                onClick={() => setViewMode("full")}
                className={`rounded-lg px-2.5 py-1 font-semibold transition cursor-pointer ${
                  viewMode === "full"
                    ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                All Territories
              </button>
            </div>
          )}
        </div>

        {/* SVG Map Canvas */}
        <div className="relative flex-1 bg-[#eef5fa] dark:bg-[#0d1726]">
          <svg
            viewBox={`0 0 ${activeMap.width} ${activeMap.height}`}
            role="img"
            aria-label={`Accurate geographical map silhouette of ${country.name}`}
            className="h-auto w-full select-none"
          >
            <defs>
              <radialGradient id={`halo-${country.cca2}`} cx="50%" cy="50%" r="60%">
                <stop offset="0%" stopColor={country.palette.primary} stopOpacity="0.16" />
                <stop offset="100%" stopColor={country.palette.primary} stopOpacity="0" />
              </radialGradient>
              <filter id={`shadow-${country.cca2}`} x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="4" stdDeviation="6" floodOpacity="0.18" />
              </filter>
            </defs>

            {/* Ambient glow behind target country */}
            <rect width={activeMap.width} height={activeMap.height} fill={`url(#halo-${country.cca2})`} />

            {/* Latitude / Longitude Graticule */}
            <path
              d={activeMap.graticulePath}
              fill="none"
              className="stroke-sky-900/10 dark:stroke-sky-200/10"
              strokeWidth={0.75}
              strokeDasharray="3 3"
            />

            {/* Surrounding Neighboring Countries for Geographic Context */}
            <g>
              {activeMap.neighborPaths.map((neighbor) => (
                <path
                  key={neighbor.id}
                  d={neighbor.d}
                  className="fill-[#e2e8f0] stroke-[#cbd5e1] dark:fill-[#182438] dark:stroke-[#293852]"
                  strokeWidth={0.85}
                >
                  {neighbor.name && <title>{neighbor.name}</title>}
                </path>
              ))}
            </g>

            {/* Target Country Silhouette */}
            <path
              d={activeMap.countryPath}
              fill={country.palette.primary}
              fillOpacity={0.28}
              stroke={country.palette.primary}
              strokeWidth={2}
              strokeLinejoin="round"
              filter={`url(#shadow-${country.cca2})`}
              className="transition-all duration-300"
            />
            <path
              d={activeMap.countryPath}
              fill="none"
              className="stroke-slate-900/45 dark:stroke-white/60"
              strokeWidth={1}
              strokeLinejoin="round"
            />

            {/* Capital City Pin */}
            {activeMap.capitalPoint && (
              <g transform={`translate(${capX}, ${capY})`}>
                <circle
                  r={11}
                  fill={country.palette.accent}
                  fillOpacity={0.22}
                  className="animate-pulse"
                />
                <circle
                  r={5}
                  fill={country.palette.primary}
                  stroke="#ffffff"
                  strokeWidth={2}
                />
                <g
                  transform={`translate(${labelOnLeft ? -10 : 10}, ${labelBelow ? 16 : -10})`}
                >
                  <rect
                    x={labelOnLeft ? -120 : 0}
                    y={-11}
                    width={120}
                    height={22}
                    rx={6}
                    className="fill-white/90 stroke-slate-200 dark:fill-slate-900/90 dark:stroke-slate-700"
                    strokeWidth={0.8}
                  />
                  <text
                    x={labelOnLeft ? -60 : 60}
                    y={3.5}
                    textAnchor="middle"
                    className="fill-slate-900 text-[10.5px] font-bold dark:fill-slate-100"
                  >
                    ★ {country.capital[0]}
                  </text>
                </g>
              </g>
            )}

            {/* Dynamic Scale Bar & Compass Badge */}
            <g transform={`translate(18, ${activeMap.height - 32})`}>
              <rect
                x={-6}
                y={-12}
                width={activeMap.scaleBarPx + 42}
                height={26}
                rx={8}
                className="fill-white/85 stroke-slate-200 dark:fill-slate-900/85 dark:stroke-slate-700"
                strokeWidth={0.8}
              />
              <line
                x1={4}
                y1={4}
                x2={4 + activeMap.scaleBarPx}
                y2={4}
                className="stroke-slate-800 dark:stroke-slate-200"
                strokeWidth={2}
              />
              <line
                x1={4}
                y1={0}
                x2={4}
                y2={8}
                className="stroke-slate-800 dark:stroke-slate-200"
                strokeWidth={1.5}
              />
              <line
                x1={4 + activeMap.scaleBarPx}
                y1={0}
                x2={4 + activeMap.scaleBarPx}
                y2={8}
                className="stroke-slate-800 dark:stroke-slate-200"
                strokeWidth={1.5}
              />
              <text
                x={10 + activeMap.scaleBarPx}
                y={7}
                className="fill-slate-700 font-mono text-[10px] font-semibold dark:fill-slate-300"
              >
                {activeMap.scaleBarKm} km
              </text>
            </g>
          </svg>
        </div>
      </div>

      {/* Right Column: Global Orthographic Globe Locator + Coordinates */}
      <div className="flex min-w-0 flex-col justify-between rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm sm:p-5 lg:col-span-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-sky-600 dark:text-sky-400">
            <Globe2 className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)]">Global Location</h2>
            <p className="text-xs text-[var(--text-secondary)]">Orbital Hemisphere View</p>
          </div>
        </div>

        {/* Orthographic Globe SVG */}
        <div className="my-4 flex items-center justify-center">
          <svg
            viewBox={`0 0 ${maps.globe.size} ${maps.globe.size}`}
            role="img"
            aria-label={`Global position of ${country.name} on Earth`}
            className="h-48 w-48 max-w-full drop-shadow-md sm:h-60 sm:w-60"
          >
            <defs>
              <radialGradient id={`globe-ocean-${country.cca2}`} cx="38%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#dff1ff" />
                <stop offset="65%" stopColor="#b8dcfa" />
                <stop offset="100%" stopColor="#8bbbe8" />
              </radialGradient>
              <radialGradient id={`globe-ocean-dark-${country.cca2}`} cx="38%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#1c3554" />
                <stop offset="70%" stopColor="#102036" />
                <stop offset="100%" stopColor="#091322" />
              </radialGradient>
            </defs>

            {/* Ocean Sphere (Light & Dark variants) */}
            <circle
              cx={maps.globe.size / 2}
              cy={maps.globe.size / 2}
              r={maps.globe.size / 2 - 10}
              fill={`url(#globe-ocean-${country.cca2})`}
              className="dark:hidden"
            />
            <circle
              cx={maps.globe.size / 2}
              cy={maps.globe.size / 2}
              r={maps.globe.size / 2 - 10}
              fill={`url(#globe-ocean-dark-${country.cca2})`}
              className="hidden dark:block"
            />

            {/* Globe Graticules */}
            <path
              d={maps.globe.graticulePath}
              fill="none"
              className="stroke-sky-900/15 dark:stroke-sky-200/15"
              strokeWidth={0.6}
            />

            {/* Global Landmasses */}
            <g>
              {maps.globe.landPaths.map((d, idx) => (
                <path
                  key={idx}
                  d={d}
                  className="fill-[#f1efe6] stroke-[#cbd5e1] dark:fill-[#1f2e45] dark:stroke-[#2d405c]"
                  strokeWidth={0.5}
                />
              ))}
            </g>

            {/* Highlighted Country on Globe */}
            {maps.globe.highlightPath && (
              <path
                d={maps.globe.highlightPath}
                fill={country.palette.primary}
                stroke="#ffffff"
                strokeWidth={1.1}
              />
            )}

            {/* Target Ring at Capital/Center */}
            {maps.globe.capitalPoint && (
              <g transform={`translate(${maps.globe.capitalPoint[0]}, ${maps.globe.capitalPoint[1]})`}>
                <circle r={12} fill="none" stroke={country.palette.primary} strokeWidth={1.6} opacity={0.6} />
                <circle r={3.5} fill={country.palette.accent} stroke="#ffffff" strokeWidth={1.2} />
              </g>
            )}

            {/* Outer Atmospheric Rim */}
            <circle
              cx={maps.globe.size / 2}
              cy={maps.globe.size / 2}
              r={maps.globe.size / 2 - 10}
              fill="none"
              className="stroke-sky-900/20 dark:stroke-sky-300/20"
              strokeWidth={1.2}
            />
          </svg>
        </div>

        {/* Location Coordinates Summary */}
        <div className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)]">
              <MapPin className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              Coordinates
            </span>
            <span className="font-mono font-semibold text-[var(--text-primary)]">
              {formatCoordinates(country.capitalCoords)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)]">
              <Compass className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              Hemisphere
            </span>
            <span className="font-semibold text-[var(--text-primary)]">
              {getHemisphereSummary(country.coords)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-[var(--text-secondary)]">Coastline Access</span>
            <span className="font-semibold text-[var(--text-primary)]">
              {country.landlocked ? "Landlocked Nation" : "Maritime / Coastal Access"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
