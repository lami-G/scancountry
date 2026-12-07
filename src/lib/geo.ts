import {
  geoAzimuthalEqualArea,
  geoBounds,
  geoCentroid,
  geoDistance,
  geoArea,
  geoGraticule,
  geoOrthographic,
  geoPath,
  type GeoPermissibleObjects,
} from "d3-geo";
import { feature as topoToFeature } from "topojson-client";
import type { Feature, FeatureCollection, Geometry, MultiPolygon, Polygon } from "geojson";
import world50mRaw from "world-atlas/countries-50m.json";
import world110mRaw from "world-atlas/countries-110m.json";
import type { CountryMapBundle, CountryRecord, MapViewData } from "@/types/country";

type CountryProps = { name?: string };
type CountryFeature = Feature<Geometry, CountryProps> & { id?: string };

// Construct accurate multi-atoll polygons for Tuvalu (missing in Natural Earth 50m)
const TUVALU_ATOLLS: [string, number, number][] = [
  ["Nanumea", 176.12, -5.68],
  ["Niutao", 177.34, -6.11],
  ["Nanumanga", 176.32, -6.29],
  ["Nui", 177.15, -7.24],
  ["Vaitupu", 178.68, -7.48],
  ["Nukufetau", 178.38, -8.0],
  ["Funafuti", 179.19, -8.52],
  ["Nukulaelae", 179.85, -9.38],
  ["Niulakita", 179.47, -10.79],
];

function createAtollRing(lng: number, lat: number, radiusDeg = 0.08): number[][] {
  const pts: number[][] = [];
  const steps = 12;
  // Clockwise winding in [lng, lat] for d3-geo spherical polygons
  for (let i = 0; i <= steps; i++) {
    const a = -(i / steps) * Math.PI * 2;
    const clampedLng = lng + Math.cos(a) * radiusDeg;
    const wrappedLng = clampedLng > 180 ? clampedLng - 360 : clampedLng < -180 ? clampedLng + 360 : clampedLng;
    pts.push([wrappedLng, lat + Math.sin(a) * radiusDeg]);
  }
  return pts;
}

const TUVALU_FEATURE: CountryFeature = {
  type: "Feature",
  id: "798",
  properties: { name: "Tuvalu" },
  geometry: {
    type: "MultiPolygon",
    coordinates: TUVALU_ATOLLS.map(([, lng, lat]) => [createAtollRing(lng, lat)]),
  },
};

let cached50m: FeatureCollection<Geometry, CountryProps> | null = null;
let cached110m: FeatureCollection<Geometry, CountryProps> | null = null;

function get50mCollection(): FeatureCollection<Geometry, CountryProps> {
  if (!cached50m) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw = world50mRaw as any;
    const fc = topoToFeature(raw, raw.objects.countries) as unknown as FeatureCollection<
      Geometry,
      CountryProps
    >;
    fc.features.push(TUVALU_FEATURE);
    cached50m = fc;
  }
  return cached50m;
}

function get110mCollection(): FeatureCollection<Geometry, CountryProps> {
  if (!cached110m) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw = world110mRaw as any;
    const fc = topoToFeature(raw, raw.objects.countries) as unknown as FeatureCollection<
      Geometry,
      CountryProps
    >;
    fc.features.push(TUVALU_FEATURE);
    cached110m = fc;
  }
  return cached110m;
}

function findFeature(
  fc: FeatureCollection<Geometry, CountryProps>,
  country: CountryRecord
): CountryFeature | undefined {
  const features = fc.features as CountryFeature[];
  return features.find(
    (f) =>
      (country.ccn3 && f.id === country.ccn3) ||
      (country.cca2 === "XK" && f.properties?.name === "Kosovo") ||
      (country.cca2 === "PS" && f.properties?.name === "Palestine")
  );
}

function extractPrimaryFocus(feature: CountryFeature): {
  focus: CountryFeature;
  hasDistantTerritories: boolean;
} {
  if (feature.geometry.type !== "MultiPolygon") {
    return { focus: feature, hasDistantTerritories: false };
  }
  const coords = (feature.geometry as MultiPolygon).coordinates;
  if (coords.length <= 1) {
    return { focus: feature, hasDistantTerritories: false };
  }

  const polys = coords.map((ringSet) => {
    const polyFeature: Feature<Polygon> = {
      type: "Feature",
      properties: {},
      geometry: { type: "Polygon", coordinates: ringSet },
    };
    return {
      ringSet,
      area: geoArea(polyFeature),
      centroid: geoCentroid(polyFeature),
    };
  });

  polys.sort((a, b) => b.area - a.area);
  const main = polys[0];
  // Large countries (e.g. USA, Russia, Canada, Indonesia) use wider inclusion radius
  const maxDistRad = main.area > 0.045 ? 0.65 : 0.34;
  const kept = polys.filter(
    (p, idx) => idx === 0 || geoDistance(main.centroid, p.centroid) <= maxDistRad
  );

  if (kept.length === coords.length) {
    return { focus: feature, hasDistantTerritories: false };
  }

  return {
    focus: {
      type: "Feature",
      id: feature.id,
      properties: feature.properties,
      geometry: {
        type: "MultiPolygon",
        coordinates: kept.map((p) => p.ringSet),
      },
    },
    hasDistantTerritories: true,
  };
}

function chooseNiceScaleKm(rawKm: number): number {
  const steps = [5, 10, 20, 25, 50, 100, 150, 200, 300, 500, 1000, 1500, 2000, 3000];
  let best = steps[0];
  for (const s of steps) {
    if (s <= rawKm) best = s;
  }
  return best;
}

function renderMapView(
  targetFeature: CountryFeature,
  allFeatures: CountryFeature[],
  country: CountryRecord,
  width = 640,
  height = 460
): MapViewData {
  const center = geoCentroid(targetFeature);
  const pad = 44;

  const proj = geoAzimuthalEqualArea()
    .rotate([-center[0], -center[1]])
    .clipExtent([
      [0, 0],
      [width, height],
    ]);

  // Fit to feature, then clamp max zoom so microstates preserve geographical context
  proj.fitExtent(
    [
      [pad, pad],
      [width - pad, height - pad],
    ],
    targetFeature as GeoPermissibleObjects
  );

  const MAX_SCALE = 11500;
  if (proj.scale() > MAX_SCALE) {
    proj.scale(MAX_SCALE).translate([width / 2, height / 2]);
  }

  const pathGen = geoPath(proj);
  const bounds = geoBounds(targetFeature);
  const rawSpanDeg = Math.max(
    Math.abs(bounds[1][0] - bounds[0][0]),
    Math.abs(bounds[1][1] - bounds[0][1]),
    0.5
  );
  const gratStep = rawSpanDeg > 40 ? 10 : rawSpanDeg > 14 ? 5 : rawSpanDeg > 5 ? 2 : 1;
  const graticulePath = pathGen(geoGraticule().step([gratStep, gratStep])()) || "";

  const countryPath = pathGen(targetFeature as GeoPermissibleObjects) || "";

  const neighborPaths: { id: string; name: string; d: string }[] = [];
  for (const f of allFeatures) {
    if (
      f === targetFeature ||
      (targetFeature.id && f.id === targetFeature.id) ||
      (!targetFeature.id &&
        targetFeature.properties?.name &&
        f.properties?.name === targetFeature.properties.name)
    ) {
      continue;
    }
    // Quick bounding-sphere filter before projecting distant polygons
    const fCenter = geoCentroid(f);
    const distRad = geoDistance(center, fCenter);
    if (distRad > 1.7 && rawSpanDeg < 75) continue;
    const d = pathGen(f as GeoPermissibleObjects);
    if (d && d.length > 0) {
      neighborPaths.push({
        id: f.id || f.properties?.name || `n-${neighborPaths.length}`,
        name: f.properties?.name || "",
        d,
      });
    }
  }

  const capPt = proj(country.capitalCoords);
  const capitalPoint: [number, number] | null =
    capPt && Number.isFinite(capPt[0]) && Number.isFinite(capPt[1])
      ? [Number(capPt[0].toFixed(1)), Number(capPt[1].toFixed(1))]
      : null;

  // Compute accurate map scale bar in km around center latitude
  const earthRadiusKm = 6371;
  const pxPerKm = proj.scale() / earthRadiusKm;
  const targetBarPx = 110;
  const scaleBarKm = chooseNiceScaleKm(targetBarPx / pxPerKm);
  const scaleBarPx = Math.max(36, Math.min(140, Math.round(scaleBarKm * pxPerKm)));

  return {
    width,
    height,
    graticulePath,
    neighborPaths,
    countryPath,
    capitalPoint,
    scaleBarKm,
    scaleBarPx,
    spanDegrees: Number(rawSpanDeg.toFixed(1)),
  };
}

export function buildCountryMapBundle(country: CountryRecord): CountryMapBundle {
  const fc50 = get50mCollection();
  const fc110 = get110mCollection();
  const all50 = fc50.features as CountryFeature[];
  const feature50 = findFeature(fc50, country) ?? TUVALU_FEATURE;

  const { focus, hasDistantTerritories } = extractPrimaryFocus(feature50);
  const primary = renderMapView(focus, all50, country);
  const fullExtent = hasDistantTerritories ? renderMapView(feature50, all50, country) : null;

  // Build orthographic globe locator centered on primary territory
  const globeSize = 260;
  const center = geoCentroid(focus);
  const globeProj = geoOrthographic()
    .rotate([-center[0], -center[1]])
    .clipAngle(90)
    .fitExtent(
      [
        [10, 10],
        [globeSize - 10, globeSize - 10],
      ],
      { type: "Sphere" }
    );
  const globePath = geoPath(globeProj);

  const landPaths: string[] = [];
  for (const f of fc110.features as CountryFeature[]) {
    const d = globePath(f as GeoPermissibleObjects);
    if (d) landPaths.push(d);
  }

  const feature110 = findFeature(fc110, country) ?? focus;
  const highlightPath = globePath(feature110 as GeoPermissibleObjects) || "";
  const capGlobe = globeProj(country.capitalCoords);
  const capitalPoint: [number, number] | null =
    capGlobe && Number.isFinite(capGlobe[0]) && Number.isFinite(capGlobe[1])
      ? [Number(capGlobe[0].toFixed(1)), Number(capGlobe[1].toFixed(1))]
      : null;

  return {
    primary,
    fullExtent,
    globe: {
      size: globeSize,
      graticulePath: globePath(geoGraticule().step([20, 20])()) || "",
      landPaths,
      highlightPath,
      capitalPoint,
    },
  };
}
