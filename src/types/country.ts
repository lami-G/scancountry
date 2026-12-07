export type Continent =
  | "Africa"
  | "Europe"
  | "Asia"
  | "North America"
  | "South America"
  | "Oceania";

export interface CountryCurrency {
  code: string;
  name: string;
  symbol: string;
}

export interface CountryBorder {
  cca2: string;
  name: string;
  slug: string;
}

export interface CountryPalette {
  primary: string;
  secondary: string;
  accent: string;
}

export interface CountryRecord {
  slug: string;
  cca2: string;
  cca3: string;
  ccn3: string;
  name: string;
  officialName: string;
  nativeName: string;
  tagline: string;
  description: string;
  facts: string[];
  capital: string[];
  capitalCoords: [number, number]; // [lng, lat]
  coords: [number, number]; // [lng, lat]
  continent: Continent;
  subregion: string;
  languages: string[];
  currencies: CountryCurrency[];
  population: number;
  populationYear: number;
  areaKm2: number;
  landlocked: boolean;
  borders: CountryBorder[];
  callingCode: string;
  tld: string;
  flagUrl: string;
  palette: CountryPalette;
  searchTerms: string[];
}

export interface MapViewData {
  width: number;
  height: number;
  graticulePath: string;
  neighborPaths: { id: string; name: string; d: string }[];
  countryPath: string;
  capitalPoint: [number, number] | null;
  scaleBarKm: number;
  scaleBarPx: number;
  spanDegrees: number;
}

export interface CountryMapBundle {
  primary: MapViewData;
  fullExtent: MapViewData | null;
  globe: {
    size: number;
    graticulePath: string;
    landPaths: string[];
    highlightPath: string;
    capitalPoint: [number, number] | null;
  };
}
