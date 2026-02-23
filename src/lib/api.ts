import type { PropertyCard, FlagsManual } from "@/src/types/property";

// ── Raw API response types (Spanish field names) ────────────────────────────

interface ApiProperty {
  id: string;
  fuente: "argenprop" | "zonaprop" | "remax" | "meli" | "properati";
  url: string;
  titulo: string | null;
  precioUsd: number | null;
  expensas: number | null;
  imagenes: string[];
  extraidoEn: string;
  descripcion: string | null;
  comentarios: string | null;
  caracteristicas: string[];
  favorito: boolean;
  visitado: boolean;
  oculto: boolean;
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
    piso: number | null;
    antiguedad: number | null;
  };
  flags: {
    porEscalera: boolean;
    balcon: boolean;
    patio: boolean;
    enConstruccion: boolean;
    aptoCredito: boolean;
    cochera: boolean;
    cocheraOpcional: boolean;
    reservado: boolean;
  };
  flagsManual: {
    cocinaGrande: boolean;
    necesitaRemodelar: boolean;
    tienePlazaCerca: boolean;
  } | null;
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
      piso: raw.detalles?.piso ?? null,
      antiguedad: raw.detalles?.antiguedad ?? null,
    },
    flags: {
      porEscalera: raw.flags?.porEscalera ?? false,
      balcon: raw.flags?.balcon ?? false,
      patio: raw.flags?.patio ?? false,
      enConstruccion: raw.flags?.enConstruccion ?? false,
      aptoCredito: raw.flags?.aptoCredito ?? false,
      cochera: raw.flags?.cochera ?? false,
      cocheraOpcional: raw.flags?.cocheraOpcional ?? false,
      reservado: raw.flags?.reservado ?? false,
    },
    flagsManual: {
      cocinaGrande: raw.flagsManual?.cocinaGrande ?? false,
      necesitaRemodelar: raw.flagsManual?.necesitaRemodelar ?? false,
      tienePlazaCerca: raw.flagsManual?.tienePlazaCerca ?? false,
    },
    description: raw.descripcion,
    comentarios: raw.comentarios ?? null,
    caracteristicas: raw.caracteristicas ?? [],
    favorito: raw.favorito ?? false,
    visitado: raw.visitado ?? false,
    oculto: raw.oculto ?? false,
  };
}

// ── API functions ────────────────────────────────────────────────────────────

export interface PropertyFilters {
  page?: number;
  pageSize?: number;
  barrio?: string;
  fuente?: string[];
  precio_min?: number;
  precio_max?: number;
  ambientes?: number[];
  dormitorios?: number;
  flags?: string[];
  exclude_flags?: string[];
  favorito?: boolean;
  oculto?: boolean;
  sort_by?: "precio" | "superficie_cubierta" | "superficie_total";
  sort_order?: "asc" | "desc";
}

export interface PropertyListResponse {
  total: number;
  page: number;
  pageSize: number;
  pages: number;
  results: PropertyCard[];
}

export async function getProperties(
  filters: PropertyFilters = {},
): Promise<PropertyListResponse> {
  const params = new URLSearchParams();
  if (filters.page) params.set("page", String(filters.page));
  if (filters.pageSize) params.set("pageSize", String(filters.pageSize));
  if (filters.barrio) params.set("barrio", filters.barrio);
  filters.fuente?.forEach((f) => params.append("fuente", f));
  if (filters.precio_min != null)
    params.set("precio_min", String(filters.precio_min));
  if (filters.precio_max != null)
    params.set("precio_max", String(filters.precio_max));
  filters.ambientes?.forEach((a) => params.append("ambientes", String(a)));
  if (filters.dormitorios != null)
    params.set("dormitorios", String(filters.dormitorios));
  filters.flags?.forEach((f) => params.append("flags", f));
  filters.exclude_flags?.forEach((f) => params.append("exclude_flags", f));
  if (filters.favorito != null)
    params.set("favorito", String(filters.favorito));
  if (filters.oculto != null)
    params.set("oculto", String(filters.oculto));
  if (filters.sort_by) params.set("sort_by", filters.sort_by);
  if (filters.sort_order) params.set("sort_order", filters.sort_order);

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/properties?${params.toString()}`,
  );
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
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/scrape`, {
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
  dormitoriosMin: number;
  superficieCubiertaMin: number;
  parkingMin: number;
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
  signal?: AbortSignal,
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
    features: {
      dormitorios_min: params.dormitoriosMin,
      superficie_cubierta_min: params.superficieCubiertaMin,
      parking_spots_min: params.parkingMin,
    },
  };

  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/scrape/batch`, {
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

export async function getProperty(
  fuente: string,
  id: string,
): Promise<PropertyCard> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/properties/${fuente}/${id}`,
  );
  if (!res.ok) throw new Error(`Property not found: ${res.status}`);
  const raw: ApiProperty = await res.json();
  return mapProperty(raw);
}

export async function markVisited(fuente: string, id: string): Promise<void> {
  await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/properties/${fuente}/${id}/visited`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitado: true }),
    },
  );
}

export async function toggleFavourite(
  fuente: string,
  id: string,
  favorito: boolean,
): Promise<PropertyCard> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/properties/${fuente}/${id}/favourite`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ favorito }),
    },
  );
  if (!res.ok) throw new Error(`Toggle favourite failed: ${res.status}`);
  const raw: ApiProperty = await res.json();
  return mapProperty(raw);
}

export async function toggleHidden(
  fuente: string,
  id: string,
  oculto: boolean,
): Promise<PropertyCard> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/properties/${fuente}/${id}/hidden`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ oculto }),
    },
  );
  if (!res.ok) throw new Error(`Toggle hidden failed: ${res.status}`);
  const raw: ApiProperty = await res.json();
  return mapProperty(raw);
}

export async function saveNotes(
  fuente: string,
  id: string,
  notes: { comentarios?: string | null; flagsManual?: FlagsManual },
): Promise<PropertyCard> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/properties/${fuente}/${id}/notes`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(notes),
    },
  );
  if (!res.ok) throw new Error(`Save notes failed: ${res.status}`);
  const raw: ApiProperty = await res.json();
  return mapProperty(raw);
}
