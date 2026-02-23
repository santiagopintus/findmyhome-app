export interface PropertyCard {
  id: string;
  title: string | null;
  priceUsd: number | null;
  expenses: number | null; // monthly expenses in ARS
  images: string[];
  url: string;
  source: "argenprop" | "zonaprop" | "remax" | "meli" | "properati";
  scrapedAt: string; // ISO 8601
  location: Location;
  details: Details;
  flags: Flags;
  flagsManual: FlagsManual;
  description: string | null;
  comentarios: string | null; // user-editable free text
  caracteristicas: string[];
  favorito: boolean;
  visitado: boolean;
  oculto: boolean;
}

export interface Location {
  barrio: string | null;
  direccion: string | null;
  ciudad: string | null;
  coordenadas: {
    latitude: number;
    longitude: number;
  } | null;
}

export interface Details {
  ambientes: number | null;
  dormitorios: number | null;
  banos: number | null;
  superficieTotal: number | null;
  superficieCubierta: number | null;
  piso: number | null; // floor number
  antiguedad: number | null; // building age in years
}

export interface Flags {
  porEscalera: boolean;
  balcon: boolean;
  patio: boolean;
  enConstruccion: boolean;
  aptoCredito: boolean;
  cochera: boolean;
  cocheraOpcional: boolean;
  reservado: boolean;
}

/** Manually toggled by the user in the table view. Never overwritten by scraping. */
export interface FlagsManual {
  cocinaGrande: boolean;
  necesitaRemodelar: boolean;
  tienePlazaCerca: boolean;
}
