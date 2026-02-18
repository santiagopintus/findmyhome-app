export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Location {
  neighborhood: string | null;
  streetAddress: string | null;
  city: string;
  coordinates: Coordinates | null;
}

export interface Details {
  rooms: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  surfaceTotalM2: number | null;
  surfaceCoveredM2: number | null;
}

export interface Flags {
  aptoCredito: boolean;
  balcon: boolean;
  cochera: boolean;
  porEscalera: boolean;
  enConstruccion: boolean;
}

export interface PropertyCard {
  id: string;
  title: string | null;
  priceUsd: number | null;
  expenses: number | null;      // monthly building expenses in ARS
  images: string[];
  url: string;
  source: "argenprop" | "zonaprop" | "remax";
  scrapedAt: string;            // ISO 8601
  location: Location;
  details: Details;
  flags: Flags;
  description: string | null;
}
