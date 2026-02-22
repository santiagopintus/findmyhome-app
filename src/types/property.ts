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
  description: string | null;
  caracteristicas: string[];
  favorito: boolean;
  visitado: boolean;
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
}

export interface Flags {
  porEscalera: boolean;
  balcon: boolean;
  enConstruccion: boolean;
  aptoCredito: boolean;
  cochera: boolean;
  cocheraOpcional: boolean;
  reservado: boolean;
}
