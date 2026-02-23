"use client";

import { useEffect, useState } from "react";
import { MapPin, Heart, ExternalLink, X, RefreshCw } from "lucide-react";
import type { PropertyCard } from "@/src/types/property";
import { toggleFavourite, scrapeProperty } from "@/src/lib/api";
import { SOURCE_LABELS, SOURCE_COLORS } from "@/src/lib/constants";
import { formatArs, formatUsd, formatDate } from "@/src/lib/formatters";
import Modal from "@/src/components/Modal";
import ImageCarousel from "@/src/components/ImageCarousel";
import FlagPills from "@/src/components/FlagPills";
import PropertyDetails from "@/src/components/PropertyDetails";

// ── Component ─────────────────────────────────────────────────────────────────

interface Props {
  property: PropertyCard;
  isOpen: boolean;
  onClose: () => void;
  onFavouriteChange?: (id: string, favorito: boolean) => void;
}

export default function PropertyModal({
  property,
  isOpen,
  onClose,
  onFavouriteChange,
}: Props) {
  const [propertyData, setPropertyData] = useState(property);
  const [isFav, setIsFav] = useState(property.favorito);
  const [favLoading, setFavLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState(false);

  useEffect(() => {
    setPropertyData(property);
    setIsFav(property.favorito);
    setRefreshError(false);
  }, [property, isOpen]);

  async function handleFavClick() {
    if (favLoading) return;
    const next = !isFav;
    setIsFav(next);
    setFavLoading(true);
    try {
      await toggleFavourite(propertyData.source, propertyData.id, next);
      onFavouriteChange?.(propertyData.id, next);
    } catch {
      setIsFav(!next);
    } finally {
      setFavLoading(false);
    }
  }

  async function handleRefresh() {
    if (refreshing) return;
    setRefreshing(true);
    setRefreshError(false);
    try {
      const { property: fresh } = await scrapeProperty(propertyData.url);
      setPropertyData(fresh);
      setIsFav(fresh.favorito);
    } catch {
      setRefreshError(true);
    } finally {
      setRefreshing(false);
    }
  }

  const { location } = propertyData;
  const locationParts = [
    location.barrio,
    location.direccion,
    location.ciudad,
  ].filter(Boolean);
  const sourceColor = SOURCE_COLORS[propertyData.source];

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="pb-6">
        {/* ── Carousel ── */}
        <div className="relative aspect-video bg-muted overflow-hidden rounded-t-2xl">
          <ImageCarousel
            images={propertyData.images}
            alt={propertyData.title ?? "Propiedad"}
            className="h-full"
            sizes="(max-width: 672px) 100vw, 672px"
          />

          {/* Source badge */}
          <span
            className="absolute top-3 left-3 z-10 text-xs font-semibold px-2.5 py-1 rounded-full text-white"
            style={{ backgroundColor: sourceColor }}
          >
            {SOURCE_LABELS[propertyData.source]}
          </span>

          {/* Date */}
          <span className="absolute bottom-3 right-3 z-10 bg-black/50 text-white text-xs px-2.5 py-1 rounded-full">
            {formatDate(propertyData.scrapedAt)}
          </span>

          {/* Refresh button */}
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="absolute top-3 right-10 z-20 p-1.5 rounded-full bg-black/40 hover:bg-black/60 transition-colors shadow disabled:opacity-60"
            aria-label="Actualizar propiedad"
            title="Re-scrapear propiedad"
          >
            <RefreshCw
              className={`w-4 h-4 text-white ${refreshing ? "animate-spin" : ""}`}
            />
          </button>

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 z-20 p-1.5 rounded-full bg-black/40 hover:bg-black/60 transition-colors shadow"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        {/* ── Content ── */}
        <div className="px-5 pt-4">
          {/* Title + fav */}
          <div className="flex items-start justify-between gap-3 mb-3">
            {propertyData.title && (
              <h2 className="text-xl font-bold text-tx leading-snug flex-1">
                {propertyData.title}
              </h2>
            )}
            <button
              onClick={handleFavClick}
              disabled={favLoading}
              aria-label={isFav ? "Quitar de favoritos" : "Agregar a favoritos"}
              className={`flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full border transition-colors shrink-0 ${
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

          {/* Price */}
          <div className="mb-1">
            <span className="text-2xl font-bold text-tx">
              {propertyData.priceUsd != null
                ? formatUsd(propertyData.priceUsd)
                : "Precio a consultar"}
            </span>
          </div>
          {refreshError && (
            <p className="text-xs text-red-500 mb-2">
              No se pudo actualizar la propiedad.
            </p>
          )}
          {propertyData.expenses != null && (
            <p className="text-sm text-tx-3 mb-4">
              Expensas: $ {formatArs(propertyData.expenses)} ARS / mes
            </p>
          )}

          {/* Location */}
          {locationParts.length > 0 && (
            <div className="flex items-start gap-1.5 text-sm text-tx-2 mb-5">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{locationParts.join(" · ")}</span>
            </div>
          )}

          <PropertyDetails details={propertyData.details} className="mb-5" />

          <FlagPills flags={propertyData.flags} className="mb-5" />

          {/* Description */}
          {propertyData.description && (
            <div className="mb-5">
              <h3 className="text-sm font-semibold text-tx-2 uppercase tracking-wide mb-2">
                Descripción
              </h3>
              <p className="text-sm text-tx-2 leading-relaxed whitespace-pre-line">
                {propertyData.description}
              </p>
            </div>
          )}

          {/* Características */}
          {propertyData.caracteristicas.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-tx-2 uppercase tracking-wide mb-2">
                Características
              </h3>
              <ul className="space-y-1">
                {propertyData.caracteristicas.map((c, i) => (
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

          {/* CTA */}
          <a
            href={propertyData.url}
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
            Ver en {SOURCE_LABELS[propertyData.source]}
          </a>
        </div>
      </div>
    </Modal>
  );
}
