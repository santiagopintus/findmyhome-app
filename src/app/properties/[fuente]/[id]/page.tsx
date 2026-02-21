"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  MapPin,
  DoorOpen,
  Bed,
  Bath,
  Maximize2,
  Home,
  Heart,
  ExternalLink,
} from "lucide-react";
import type { PropertyCard } from "@/src/types/property";
import { getProperty, markVisited, toggleFavourite } from "@/src/lib/api";
import {
  SOURCE_LABELS,
  SOURCE_COLORS,
  FLAGS_CONFIG,
} from "@/src/lib/constants";

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatArs(value: number) {
  return value.toLocaleString("es-AR");
}

function formatUsd(value: number) {
  return `USD ${value.toLocaleString("es-AR")}`;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24),
  );
  if (diffDays === 0) return "hoy";
  if (diffDays === 1) return "ayer";
  if (diffDays < 7) return `hace ${diffDays} días`;
  if (diffDays < 30) return `hace ${Math.floor(diffDays / 7)} sem.`;
  return date.toLocaleDateString("es-AR", { day: "numeric", month: "short" });
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function Skeleton() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-6 animate-pulse">
      <div className="h-6 w-24 bg-gray-200 rounded mb-6" />
      <div className="aspect-video bg-gray-200 rounded-2xl mb-6" />
      <div className="h-7 bg-gray-200 rounded mb-3 w-3/4" />
      <div className="h-6 bg-gray-200 rounded mb-2 w-1/3" />
      <div className="h-4 bg-gray-200 rounded mb-6 w-1/4" />
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-4 bg-gray-200 rounded w-full" />
        ))}
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function PropertyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const fuente = params.fuente as string;
  const id = params.id as string;

  const [property, setProperty] = useState<PropertyCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isFav, setIsFav] = useState(false);
  const [favLoading, setFavLoading] = useState(false);

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const prop = await getProperty(fuente, id);
        if (cancelled) return;
        setProperty(prop);
        setIsFav(prop.favorito);
        if (!prop.visitado) {
          markVisited(fuente, id).catch(() => {
            /* silent */
          });
        }
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [fuente, id]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const scrollTo = useCallback(
    (index: number) => emblaApi?.scrollTo(index),
    [emblaApi],
  );

  async function handleFavClick() {
    if (!property || favLoading) return;
    const next = !isFav;
    setIsFav(next);
    setFavLoading(true);
    try {
      await toggleFavourite(property.source, property.id, next);
    } catch {
      setIsFav(!next);
    } finally {
      setFavLoading(false);
    }
  }

  if (loading) return <Skeleton />;

  if (error || !property) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <p className="text-gray-500 mb-4">No se encontró la propiedad.</p>
        <button
          onClick={() => router.back()}
          className="text-sm font-medium text-primary hover:underline"
        >
          ← Volver
        </button>
      </div>
    );
  }

  const { location, details, flags } = property;
  const locationParts = [
    location.barrio,
    location.direccion,
    location.ciudad,
  ].filter(Boolean);
  const activeFlags = FLAGS_CONFIG.filter(({ key }) => flags[key]);
  const sourceColor =
    SOURCE_COLORS[property.source as keyof typeof SOURCE_COLORS];

  return (
    <main className="max-w-2xl mx-auto px-4 py-6 pb-24">
      {/* ── Header row ── */}
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver
        </button>

        <button
          onClick={handleFavClick}
          disabled={favLoading}
          aria-label={isFav ? "Quitar de favoritos" : "Agregar a favoritos"}
          className={`flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full border transition-colors ${
            isFav
              ? "border-primary text-primary"
              : "border-gray-300 text-gray-500"
          }`}
        >
          <Heart
            className={`w-4 h-4 transition-colors ${isFav ? "fill-primary stroke-primary" : "fill-none stroke-current"}`}
          />
          {isFav ? "Guardado" : "Guardar"}
        </button>
      </div>

      {/* ── Carousel ── */}
      <div className="relative aspect-[16/9] bg-gray-100 rounded-2xl overflow-hidden mb-6">
        {property.images.length > 0 ? (
          <>
            <div className="overflow-hidden h-full" ref={emblaRef}>
              <div className="flex h-full">
                {property.images.map((src, i) => (
                  <div key={i} className="flex-none w-full h-full relative">
                    <Image
                      src={src}
                      alt={`${property.title ?? "Propiedad"} — foto ${i + 1}`}
                      fill
                      loading={i === 0 ? "eager" : "lazy"}
                      className="object-cover"
                      sizes="(max-width: 672px) 100vw, 672px"
                    />
                  </div>
                ))}
              </div>
            </div>

            {property.images.length > 1 && (
              <>
                <button
                  onClick={scrollPrev}
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-1.5 shadow z-10"
                  aria-label="Foto anterior"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-700" />
                </button>
                <button
                  onClick={scrollNext}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-1.5 shadow z-10"
                  aria-label="Siguiente foto"
                >
                  <ChevronRight className="w-5 h-5 text-gray-700" />
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                  {property.images.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => scrollTo(i)}
                      aria-label={`Ir a foto ${i + 1}`}
                      className="w-2 h-2 rounded-full transition-colors"
                      style={{
                        backgroundColor:
                          i === selectedIndex
                            ? "white"
                            : "rgba(255,255,255,0.5)",
                      }}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-300">
            <Home className="w-20 h-20" strokeWidth={1} />
            <span className="text-sm mt-2">Sin fotos</span>
          </div>
        )}

        {/* Source badge + date */}
        <span
          className="absolute top-3 left-3 z-10 text-xs font-semibold px-2.5 py-1 rounded-full text-white"
          style={{ backgroundColor: sourceColor }}
        >
          {SOURCE_LABELS[property.source as keyof typeof SOURCE_LABELS]}
        </span>
        <span className="absolute top-3 right-3 z-10 bg-black/50 text-white text-xs px-2.5 py-1 rounded-full">
          {formatDate(property.scrapedAt)}
        </span>
      </div>

      {/* ── Title ── */}
      {property.title && (
        <h1 className="text-xl font-bold text-gray-900 mb-2 leading-snug">
          {property.title}
        </h1>
      )}

      {/* ── Price ── */}
      <div className="mb-1">
        <span className="text-2xl font-bold text-gray-900">
          {property.priceUsd != null
            ? formatUsd(property.priceUsd)
            : "Precio a consultar"}
        </span>
      </div>
      {property.expenses != null && (
        <p className="text-sm text-gray-500 mb-4">
          Expensas: $ {formatArs(property.expenses)} ARS / mes
        </p>
      )}

      {/* ── Location ── */}
      {locationParts.length > 0 && (
        <div className="flex items-start gap-1.5 text-sm text-gray-600 mb-5">
          <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{locationParts.join(" · ")}</span>
        </div>
      )}

      {/* ── Details table ── */}
      {(details.ambientes != null ||
        details.dormitorios != null ||
        details.banos != null ||
        details.superficieTotal != null ||
        details.superficieCubierta != null) && (
        <div className="border border-gray-100 rounded-xl overflow-hidden mb-5">
          {[
            details.ambientes != null && {
              icon: <DoorOpen className="w-4 h-4" />,
              label: "Ambientes",
              value: details.ambientes,
            },
            details.dormitorios != null && {
              icon: <Bed className="w-4 h-4" />,
              label: "Dormitorios",
              value: details.dormitorios,
            },
            details.banos != null && {
              icon: <Bath className="w-4 h-4" />,
              label: "Baños",
              value: details.banos,
            },
            details.superficieTotal != null && {
              icon: <Maximize2 className="w-4 h-4" />,
              label: "Sup. total",
              value: `${details.superficieTotal} m²`,
            },
            details.superficieCubierta != null && {
              icon: <Maximize2 className="w-4 h-4" />,
              label: "Sup. cubierta",
              value: `${details.superficieCubierta} m²`,
            },
          ]
            .filter(Boolean)
            .map((row, i, arr) => {
              const { icon, label, value } = row as {
                icon: React.ReactNode;
                label: string;
                value: React.ReactNode;
              };
              return (
                <div
                  key={label}
                  className={`flex items-center justify-between px-4 py-3 text-sm ${
                    i < arr.length - 1 ? "border-b border-gray-100" : ""
                  }`}
                >
                  <span className="flex items-center gap-2 text-gray-500">
                    {icon}
                    {label}
                  </span>
                  <span className="font-semibold text-gray-900">{value}</span>
                </div>
              );
            })}
        </div>
      )}

      {/* ── Flag pills ── */}
      {activeFlags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-5">
          {activeFlags.map(({ key, label, color, icon }) => (
            <span
              key={key}
              className="flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium text-white"
              style={{ backgroundColor: color }}
            >
              <span>{icon}</span>
              {label}
            </span>
          ))}
        </div>
      )}

      {/* ── Description ── */}
      {property.description && (
        <div className="mb-5">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">
            Descripción
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
            {property.description}
          </p>
        </div>
      )}

      {/* ── Características ── */}
      {property.caracteristicas.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">
            Características
          </h2>
          <ul className="space-y-1">
            {property.caracteristicas.map((c, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-gray-600"
              >
                <span
                  className="mt-0.5 w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: sourceColor }}
                />
                {c}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── CTA button ── */}
      <a
        href={property.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl text-sm font-semibold border-2 transition-colors hover:text-white"
        style={{
          borderColor: sourceColor,
          color: sourceColor,
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLAnchorElement).style.backgroundColor =
            sourceColor;
          (e.currentTarget as HTMLAnchorElement).style.color = "white";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLAnchorElement).style.backgroundColor = "";
          (e.currentTarget as HTMLAnchorElement).style.color = sourceColor;
        }}
      >
        <ExternalLink className="w-4 h-4" />
        Ver en {SOURCE_LABELS[property.source as keyof typeof SOURCE_LABELS]}
      </a>
    </main>
  );
}
