"use client";

import { useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Building2,
  Bed,
  Bath,
  Maximize2,
} from "lucide-react";
import type { PropertyCard as PropertyCardType } from "@/app/types/property";

// ── Helpers ──────────────────────────────────────────────────────────────────

const SOURCE_LABELS: Record<PropertyCardType["source"], string> = {
  zonaprop: "ZonaProp",
  argenprop: "ArgenProp",
  remax: "RE/MAX",
};

const SOURCE_CLASSES: Record<PropertyCardType["source"], string> = {
  zonaprop: "bg-blue-600 text-white",
  argenprop: "bg-emerald-600 text-white",
  remax: "bg-red-600 text-white",
};

function formatArs(value: number) {
  return value.toLocaleString("es-AR");
}

function formatUsd(value: number) {
  return `USD ${value.toLocaleString("es-AR")}`;
}

// ── Component ─────────────────────────────────────────────────────────────────

interface Props {
  property: PropertyCardType;
}

export default function PropertyCard({ property }: Props) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  const scrollPrev = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      emblaApi?.scrollPrev();
    },
    [emblaApi]
  );

  const scrollNext = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      emblaApi?.scrollNext();
    },
    [emblaApi]
  );

  const { location, details, flags } = property;
  const locationLabel = [location.neighborhood, location.city]
    .filter(Boolean)
    .join(", ");

  const activeFlags = [
    flags.aptoCredito && { label: "Apto Crédito", cls: "bg-green-50 text-green-700 border-green-200" },
    flags.cochera     && { label: "Cochera",       cls: "bg-blue-50 text-blue-700 border-blue-200" },
    flags.balcon      && { label: "Balcón",        cls: "bg-purple-50 text-purple-700 border-purple-200" },
    flags.enConstruccion && { label: "En construcción", cls: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  ].filter(Boolean) as { label: string; cls: string }[];

  return (
    <article className="rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow group cursor-pointer">

      {/* ── Carousel ── */}
      <div className="relative aspect-[4/3] bg-gray-100">
        <div className="overflow-hidden h-full" ref={emblaRef}>
          <div className="flex h-full">
            {property.images.length > 0 ? (
              property.images.map((src, i) => (
                <div key={i} className="flex-none w-full h-full relative">
                  <Image
                    src={src}
                    alt={`${property.title ?? "Propiedad"} — foto ${i + 1}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </div>
              ))
            ) : (
              <div className="flex-none w-full h-full flex items-center justify-center text-gray-400 text-sm">
                Sin fotos
              </div>
            )}
          </div>
        </div>

        {/* Nav arrows — visible on hover */}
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

        {/* Source badge */}
        <span
          className={`absolute top-2 left-2 z-10 text-xs font-semibold px-2 py-0.5 rounded-full ${SOURCE_CLASSES[property.source]}`}
        >
          {SOURCE_LABELS[property.source]}
        </span>

        {/* Image count */}
        {property.images.length > 1 && (
          <span className="absolute bottom-2 right-2 z-10 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full">
            {property.images.length} fotos
          </span>
        )}
      </div>

      {/* ── Info ── */}
      <div className="p-3 space-y-1.5">

        {/* Price row */}
        <div className="flex items-baseline flex-wrap gap-x-2">
          <span className="text-lg font-semibold text-gray-900">
            {property.priceUsd != null
              ? formatUsd(property.priceUsd)
              : "Precio a consultar"}
          </span>
          {property.expenses != null && (
            <span className="text-sm text-gray-500">
              + Expensas ${formatArs(property.expenses)}/mes
            </span>
          )}
        </div>

        {/* Location */}
        <div className="flex items-center gap-1 text-sm text-gray-600">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="truncate">{locationLabel || "Ubicación no disponible"}</span>
        </div>

        {/* Details row */}
        <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-sm text-gray-600">
          {details.rooms != null && (
            <span className="flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5" />
              {details.rooms} amb.
            </span>
          )}
          {details.bedrooms != null && (
            <span className="flex items-center gap-1">
              <Bed className="w-3.5 h-3.5" />
              {details.bedrooms} dorm.
            </span>
          )}
          {details.bathrooms != null && (
            <span className="flex items-center gap-1">
              <Bath className="w-3.5 h-3.5" />
              {details.bathrooms} {details.bathrooms === 1 ? "baño" : "baños"}
            </span>
          )}
          {details.surfaceCoveredM2 != null && (
            <span className="flex items-center gap-1">
              <Maximize2 className="w-3.5 h-3.5" />
              {details.surfaceCoveredM2} m²
            </span>
          )}
        </div>

        {/* Flags */}
        {activeFlags.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-0.5">
            {activeFlags.map(({ label, cls }) => (
              <span
                key={label}
                className={`text-xs px-1.5 py-0.5 rounded-full border ${cls}`}
              >
                {label}
              </span>
            ))}
          </div>
        )}

      </div>
    </article>
  );
}
