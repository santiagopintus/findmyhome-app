"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  DoorOpen,
  Bed,
  Bath,
  Maximize2,
  Home,
  Heart,
} from "lucide-react";
import type { PropertyCard as PropertyCardType } from "@/app/types/property";
import { toggleFavourite } from "@/app/lib/api";

// ── Helpers ──────────────────────────────────────────────────────────────────

const SOURCE_LABELS: Record<PropertyCardType["source"], string> = {
  zonaprop: "ZonaProp",
  argenprop: "ArgenProp",
  remax: "RE/MAX",
  meli: "MercadoLibre",
};

const SOURCE_COLORS: Record<PropertyCardType["source"], string> = {
  argenprop: "#E63946",
  zonaprop: "#2563EB",
  remax: "#DC2626",
  meli: "#F59E0B",
};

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

// ── Flag pills ────────────────────────────────────────────────────────────────

const FLAGS_CONFIG = [
  {
    key: "aptoCredito" as const,
    label: "Apto crédito",
    color: "#2563EB",
    icon: "🏦",
  },
  { key: "cochera" as const, label: "Cochera", color: "#7C3AED", icon: "🚗" },
  { key: "balcon" as const, label: "Balcón", color: "#059669", icon: "🌿" },
  {
    key: "enConstruccion" as const,
    label: "En construcción",
    color: "#D97706",
    icon: "🔨",
  },
  {
    key: "porEscalera" as const,
    label: "Sin ascensor",
    color: "#6B7280",
    icon: "🪜",
  },
];

// ── Placeholder ───────────────────────────────────────────────────────────────

function HousePlaceholder() {
  return (
    <div className="flex-none w-full h-full flex flex-col items-center justify-center bg-gray-100 text-gray-300">
      <Home className="w-16 h-16" strokeWidth={1} />
      <span className="text-xs mt-2">Sin fotos</span>
    </div>
  );
}

// ── Toast ─────────────────────────────────────────────────────────────────────

function ErrorToast({
  message,
  onDone,
}: {
  message: string;
  onDone: () => void;
}) {
  useEffect(() => {
    const t = setTimeout(onDone, 3000);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[100] bg-gray-900 text-white text-sm px-4 py-2 rounded-full shadow-lg pointer-events-none">
      {message}
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────

interface Props {
  property: PropertyCardType;
  onFavouriteChange?: (id: string, favorito: boolean) => void;
}

export default function PropertyCard({ property, onFavouriteChange }: Props) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFav, setIsFav] = useState(property.favorito);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [favLoading, setFavLoading] = useState(false);

  // Keep local state in sync when the prop changes (e.g. after filter switch)
  useEffect(() => {
    setIsFav(property.favorito);
  }, [property.favorito]);

  const scrollPrev = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      emblaApi?.scrollPrev();
    },
    [emblaApi],
  );
  const scrollNext = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      emblaApi?.scrollNext();
    },
    [emblaApi],
  );
  const scrollTo = useCallback(
    (e: React.MouseEvent, index: number) => {
      e.preventDefault();
      emblaApi?.scrollTo(index);
    },
    [emblaApi],
  );

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  async function handleFavClick(e: React.MouseEvent) {
    e.preventDefault();
    if (favLoading) return;

    const next = !isFav;
    setIsFav(next); // optimistic update
    setFavLoading(true);

    try {
      await toggleFavourite(property.source, property.id, next);
      onFavouriteChange?.(property.id, next);
    } catch {
      setIsFav(!next); // revert
      setToastMsg("No se pudo actualizar favorito. Intentá de nuevo.");
    } finally {
      setFavLoading(false);
    }
  }

  const { location, details, flags } = property;
  const locationParts = [location.barrio, location.ciudad].filter(Boolean);
  const locationLabel = locationParts.join(" · ");
  const activeFlags = FLAGS_CONFIG.filter(({ key }) => flags[key]);

  return (
    <>
      {toastMsg && (
        <ErrorToast message={toastMsg} onDone={() => setToastMsg(null)} />
      )}

      <article
        className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-shadow group cursor-pointer flex flex-col"
        style={{ backgroundColor: "#f7f6f2" }}
      >
        {/* ── Carousel ── */}
        <div className="relative aspect-[4/3] bg-gray-100 flex-shrink-0">
          <div className="overflow-hidden h-full" ref={emblaRef}>
            <div className="flex h-full">
              {property.images.length > 0 ? (
                property.images.map((src, i) => (
                  <div key={i} className="flex-none w-full h-full relative">
                    <Image
                      src={src}
                      alt={`${property.title ?? "Propiedad"} — foto ${i + 1}`}
                      fill
                      loading="lazy"
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                ))
              ) : (
                <HousePlaceholder />
              )}
            </div>
          </div>

          {/* Nav arrows */}
          {property.images.length > 1 && (
            <>
              <button
                onClick={scrollPrev}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-1.5 shadow opacity-0 group-hover:opacity-100 transition-opacity z-10"
                aria-label="Foto anterior"
              >
                <ChevronLeft className="w-4 h-4 text-gray-700" />
              </button>
              <button
                onClick={scrollNext}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-1.5 shadow opacity-0 group-hover:opacity-100 transition-opacity z-10"
                aria-label="Siguiente foto"
              >
                <ChevronRight className="w-4 h-4 text-gray-700" />
              </button>
            </>
          )}

          {/* Dot indicators */}
          {property.images.length > 1 && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-10">
              {property.images.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => scrollTo(e, i)}
                  aria-label={`Ir a foto ${i + 1}`}
                  className="w-1.5 h-1.5 rounded-full transition-colors"
                  style={{
                    backgroundColor:
                      i === selectedIndex ? "white" : "rgba(255,255,255,0.5)",
                  }}
                />
              ))}
            </div>
          )}

          {/* Source badge — top-left */}
          <span
            className="absolute top-2 left-2 z-10 text-xs font-semibold px-2 py-0.5 rounded-full text-white"
            style={{ backgroundColor: SOURCE_COLORS[property.source] }}
          >
            {SOURCE_LABELS[property.source]}
          </span>

          {/* Scraped date — top-right (behind heart when fav is active, but heart is further right) */}
          <span className="absolute top-2 right-10 z-10 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full">
            {formatDate(property.scrapedAt)}
          </span>

          {/* Favourite heart — top-right */}
          <button
            onClick={handleFavClick}
            aria-label={isFav ? "Quitar de favoritos" : "Agregar a favoritos"}
            className="absolute top-2 right-2 z-10 p-1.5 rounded-full transition-transform active:scale-90"
            style={{ filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.5))" }}
          >
            <Heart
              className="w-5 h-5 transition-colors"
              style={{
                fill: isFav ? "#FF385C" : "none",
                stroke: isFav ? "#FF385C" : "white",
              }}
            />
          </button>
        </div>

        {/* ── Info ── */}
        <div className="p-3 flex flex-col gap-1.5 flex-1">
          {/* Title */}
          {property.title && (
            <p
              className="text-sm font-semibold text-gray-900 truncate"
              title={property.title}
            >
              {property.title}
            </p>
          )}

          {/* Price */}
          <div className="flex items-baseline flex-wrap gap-x-2">
            <span className="text-lg font-bold text-gray-900">
              {property.priceUsd != null
                ? formatUsd(property.priceUsd)
                : "Precio a consultar"}
            </span>
          </div>
          {property.expenses != null && (
            <p className="text-xs text-gray-500">
              Expensas: $ {formatArs(property.expenses)} ARS / mes
            </p>
          )}

          {/* Location */}
          {locationLabel && (
            <div className="flex items-center gap-1 text-sm text-gray-600">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">{locationLabel}</span>
            </div>
          )}

          {/* Details row */}
          <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-sm text-gray-600">
            {details.ambientes != null && (
              <span className="flex items-center gap-1">
                <DoorOpen className="w-3.5 h-3.5" />
                {details.ambientes} amb.
              </span>
            )}
            {details.dormitorios != null && (
              <span className="flex items-center gap-1">
                <Bed className="w-3.5 h-3.5" />
                {details.dormitorios} dorm.
              </span>
            )}
            {details.banos != null && (
              <span className="flex items-center gap-1">
                <Bath className="w-3.5 h-3.5" />
                {details.banos} {details.banos === 1 ? "baño" : "baños"}
              </span>
            )}
            {(details.superficieTotal != null ||
              details.superficieCubierta != null) && (
              <span className="flex items-center gap-1">
                <Maximize2 className="w-3.5 h-3.5" />
                {[
                  details.superficieTotal != null &&
                    `${details.superficieTotal} m² tot.`,
                  details.superficieCubierta != null &&
                    `${details.superficieCubierta} m² cub.`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            )}
          </div>

          {/* Flag pills */}
          <div className="flex flex-wrap gap-1 min-h-[1.75rem]">
            {activeFlags.map(({ key, label, color, icon }) => (
              <span
                key={key}
                className="rounded-full px-2 py-0.5 text-xs font-medium text-white flex items-center gap-1"
                style={{ backgroundColor: color }}
              >
                <span>{icon}</span>
                {label}
              </span>
            ))}
          </div>

          {/* Description + link */}
          <div className="flex items-end justify-between gap-2 mt-auto pt-1">
            {property.description ? (
              <p
                className="text-xs text-gray-500 flex-1 min-w-0"
                style={{
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {property.description}
              </p>
            ) : (
              <span />
            )}
            <a
              href={property.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex-shrink-0 text-xs font-medium hover:underline transition-colors"
              style={{ color: "#FF385C" }}
              aria-label={`Ver propiedad en ${SOURCE_LABELS[property.source]}`}
            >
              Ver →
            </a>
          </div>
        </div>
      </article>
    </>
  );
}
