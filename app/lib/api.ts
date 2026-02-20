import type { PropertyCard } from "@/app/types/property";

const BASE_URL = "http://localhost:8000";

// ── Raw API response types (Spanish field names) ────────────────────────────

interface ApiProperty {
  id: string;
  fuente: "argenprop" | "zonaprop" | "remax" | "meli";
  url: string;
  titulo: string | null;
  precioUsd: number | null;
  expensas: number | null;
  imagenes: string[];
  extraidoEn: string;
  descripcion: string | null;
  favorito: boolean;
  ubicacion: {
    barrio: string | null;
    direccion: string | null;
    ciudad: string | null;
    coordenadas: { latitude: number; longitude: number } | null;
  };
  detalles: {
    ambientes: number | null;
    dormitorios: number | null;
    banos: number | null;
    superficieTotal: number | null;
    superficieCubierta: number | null;
  };
  flags: {
    porEscalera: boolean;
    balcon: boolean;
    enConstruccion: boolean;
    aptoCredito: boolean;
    cochera: boolean;
  };
}

interface ApiListResponse {
  total: number;
  page: number;
  pageSize: number;
  pages: number;
  results: ApiProperty[];
}

// ── Mapper ──────────────────────────────────────────────────────────────────

function mapProperty(raw: ApiProperty): PropertyCard {
  return {
    id: raw.id,
    title: raw.titulo,
    priceUsd: raw.precioUsd,
    expenses: raw.expensas,
    images: raw.imagenes ?? [],
    url: raw.url,
    source: raw.fuente,
    scrapedAt: raw.extraidoEn,
    description: raw.descripcion,
    location: {
      barrio: raw.ubicacion?.barrio ?? null,
      direccion: raw.ubicacion?.direccion ?? null,
      ciudad: raw.ubicacion?.ciudad ?? null,
      coordenadas: raw.ubicacion?.coordenadas ?? null,
    },
    details: {
      ambientes: raw.detalles?.ambientes ?? null,
      dormitorios: raw.detalles?.dormitorios ?? null,
      banos: raw.detalles?.banos ?? null,
      superficieTotal: raw.detalles?.superficieTotal ?? null,
      superficieCubierta: raw.detalles?.superficieCubierta ?? null,
    },
    flags: {
      porEscalera: raw.flags?.porEscalera ?? false,
      balcon: raw.flags?.balcon ?? false,
      enConstruccion: raw.flags?.enConstruccion ?? false,
      aptoCredito: raw.flags?.aptoCredito ?? false,
      cochera: raw.flags?.cochera ?? false,
    },
    favorito: raw.favorito ?? false,
  };
}

// ── API functions ────────────────────────────────────────────────────────────

export interface PropertyFilters {
  page?: number;
  pageSize?: number;
  barrio?: string;
  fuente?: string;
  precio_min?: number;
  precio_max?: number;
  ambientes?: number;
  dormitorios?: number;
  flags?: string[];
  favorito?: boolean;
}

export interface PropertyListResponse {
  total: number;
  page: number;
  pageSize: number;
  pages: number;
  results: PropertyCard[];
}

export async function getProperties(
  filters: PropertyFilters = {}
): Promise<PropertyListResponse> {
  const params = new URLSearchParams();
  if (filters.page) params.set("page", String(filters.page));
  if (filters.pageSize) params.set("pageSize", String(filters.pageSize));
  if (filters.barrio) params.set("barrio", filters.barrio);
  if (filters.fuente) params.set("fuente", filters.fuente);
  if (filters.precio_min != null)
    params.set("precio_min", String(filters.precio_min));
  if (filters.precio_max != null)
    params.set("precio_max", String(filters.precio_max));
  if (filters.ambientes != null)
    params.set("ambientes", String(filters.ambientes));
  if (filters.dormitorios != null)
    params.set("dormitorios", String(filters.dormitorios));
  filters.flags?.forEach((f) => params.append("flags", f));
  if (filters.favorito != null) params.set("favorito", String(filters.favorito));

  const res = await fetch(`${BASE_URL}/properties?${params.toString()}`);
  if (!res.ok) throw new Error(`Error fetching properties: ${res.status}`);
  const data: ApiListResponse = await res.json();

  return {
    total: data.total,
    page: data.page,
    pageSize: data.pageSize,
    pages: data.pages,
    results: data.results.map(mapProperty),
  };
}

export interface ScrapeResult {
  status: number;
  property: PropertyCard;
}

export async function scrapeProperty(url: string): Promise<ScrapeResult> {
  const res = await fetch(`${BASE_URL}/scrape`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });

  if (res.status === 400 || res.status === 500) {
    throw Object.assign(new Error("Scrape error"), { status: res.status });
  }

  if (!res.ok) {
    throw Object.assign(new Error("Scrape error"), { status: res.status });
  }

  const raw: ApiProperty = await res.json();
  return { status: res.status, property: mapProperty(raw) };
}

export interface BatchScrapeParams {
  neighborhoods: string[];
  precioMin: number;
  precioMax: number;
}

export interface BatchScrapeResult {
  inserted: PropertyCard[];
  updated: PropertyCard[];
  total_inserted: number;
  total_updated: number;
  errors: string[];
}

interface ApiBatchResponse {
  inserted: ApiProperty[];
  updated: ApiProperty[];
  total_inserted: number;
  total_updated: number;
  errors: string[];
}

export async function scrapeBatch(
  params: BatchScrapeParams,
  signal?: AbortSignal
): Promise<BatchScrapeResult> {
  const body = {
    location: {
      city: "Buenos Aires",
      neighborhoods: params.neighborhoods,
    },
    price: {
      currency: "USD",
      min: params.precioMin,
      max: params.precioMax,
    },
  };

  const res = await fetch(`${BASE_URL}/scrape/batch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok) throw new Error(`Batch scrape failed: ${res.status}`);

  const data: ApiBatchResponse = await res.json();
  return {
    inserted: data.inserted.map(mapProperty),
    updated: data.updated.map(mapProperty),
    total_inserted: data.total_inserted,
    total_updated: data.total_updated,
    errors: data.errors ?? [],
  };
}

export async function toggleFavourite(
  fuente: string,
  id: string,
  favorito: boolean
): Promise<PropertyCard> {
  const res = await fetch(`${BASE_URL}/properties/${fuente}/${id}/favourite`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ favorito }),
  });
  if (!res.ok) throw new Error(`Toggle favourite failed: ${res.status}`);
  const raw: ApiProperty = await res.json();
  return mapProperty(raw);
}
