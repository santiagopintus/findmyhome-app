"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, MapPin, Heart, ExternalLink } from "lucide-react";
import type { PropertyCard } from "@/src/types/property";
import { getProperty, markVisited, toggleFavourite } from "@/src/lib/api";
import { SOURCE_LABELS, SOURCE_COLORS } from "@/src/lib/constants";
import { formatArs, formatUsd, formatDate } from "@/src/lib/formatters";
import ImageCarousel from "@/src/components/ImageCarousel";
import FlagPills from "@/src/components/FlagPills";
import PropertyDetails from "@/src/components/PropertyDetails";

// ── Skeleton ──────────────────────────────────────────────────────────────────

function Skeleton() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-6 animate-pulse">
      <div className="h-6 w-24 bg-skel rounded mb-6" />
      <div className="aspect-video bg-skel rounded-2xl mb-6" />
      <div className="h-7 bg-skel rounded mb-3 w-3/4" />
      <div className="h-6 bg-skel rounded mb-2 w-1/3" />
      <div className="h-4 bg-skel rounded mb-6 w-1/4" />
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-4 bg-skel rounded w-full" />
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
        <p className="text-tx-3 mb-4">No se encontró la propiedad.</p>
        <button
          onClick={() => router.back()}
          className="text-sm font-medium text-primary hover:underline"
        >
          ← Volver
        </button>
      </div>
    );
  }

  const { location } = property;
  const locationParts = [
    location.barrio,
    location.direccion,
    location.ciudad,
  ].filter(Boolean);
  const sourceColor = SOURCE_COLORS[property.source];

  return (
    <main className="max-w-2xl mx-auto px-4 py-6 pb-24 bg-surface min-h-screen">
      {/* ── Header row ── */}
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm font-medium text-tx-2 hover:text-tx transition-colors"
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
              : "border-bd-strong text-tx-3"
          }`}
        >
          <Heart
            className={`w-4 h-4 transition-colors ${isFav ? "fill-primary stroke-primary" : "fill-none stroke-current"}`}
          />
          {isFav ? "Guardado" : "Guardar"}
        </button>
      </div>

      {/* ── Carousel ── */}
      <div className="relative aspect-[16/9] bg-muted rounded-2xl overflow-hidden mb-6">
        <ImageCarousel
          images={property.images}
          alt={property.title ?? "Propiedad"}
          className="h-full"
          sizes="(max-width: 672px) 100vw, 672px"
        />

        {/* Source badge + date */}
        <span
          className="absolute top-3 left-3 z-10 text-xs font-semibold px-2.5 py-1 rounded-full text-white"
          style={{ backgroundColor: sourceColor }}
        >
          {SOURCE_LABELS[property.source]}
        </span>
        <span className="absolute top-3 right-3 z-10 bg-black/50 text-white text-xs px-2.5 py-1 rounded-full">
          {formatDate(property.scrapedAt)}
        </span>
      </div>

      {/* ── Title ── */}
      {property.title && (
        <h1 className="text-xl font-bold text-tx mb-2 leading-snug">
          {property.title}
        </h1>
      )}

      {/* ── Price ── */}
      <div className="mb-1">
        <span className="text-2xl font-bold text-tx">
          {property.priceUsd != null
            ? formatUsd(property.priceUsd)
            : "Precio a consultar"}
        </span>
      </div>
      {property.expenses != null && (
        <p className="text-sm text-tx-3 mb-4">
          Expensas: $ {formatArs(property.expenses)} ARS / mes
        </p>
      )}

      {/* ── Location ── */}
      {locationParts.length > 0 && (
        <div className="flex items-start gap-1.5 text-sm text-tx-2 mb-5">
          <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{locationParts.join(" · ")}</span>
        </div>
      )}

      <PropertyDetails details={property.details} className="mb-5" />

      <FlagPills flags={property.flags} className="mb-5" />

      {/* ── Description ── */}
      {property.description && (
        <div className="mb-5">
          <h2 className="text-sm font-semibold text-tx-2 uppercase tracking-wide mb-2">
            Descripción
          </h2>
          <p className="text-sm text-tx-2 leading-relaxed whitespace-pre-line">
            {property.description}
          </p>
        </div>
      )}

      {/* ── Características ── */}
      {property.caracteristicas.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-tx-2 uppercase tracking-wide mb-2">
            Características
          </h2>
          <ul className="space-y-1">
            {property.caracteristicas.map((c, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-tx-2">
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
        className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl text-sm font-semibold border-2 transition-colors hover:bg-[var(--src-color)] hover:text-white"
        style={
          {
            borderColor: sourceColor,
            color: sourceColor,
            "--src-color": sourceColor,
          } as React.CSSProperties
        }
      >
        <ExternalLink className="w-4 h-4" />
        Ver en {SOURCE_LABELS[property.source]}
      </a>
    </main>
  );
}
