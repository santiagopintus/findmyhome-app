"use client";

import { useEffect, useState } from "react";
import {
  MapPin,
  DoorOpen,
  Bed,
  Bath,
  Maximize2,
  Heart,
  EyeOff,
} from "lucide-react";
import type { PropertyCard as PropertyCardType } from "@/src/types/property";
import { toggleFavourite, toggleHidden, markVisited } from "@/src/lib/api";
import { SOURCE_LABELS, SOURCE_COLORS } from "@/src/lib/constants";
import { formatArs, formatUsd } from "@/src/lib/formatters";
import ImageCarousel from "@/src/components/ImageCarousel";
import FlagPills from "@/src/components/FlagPills";
import PropertyModal from "@/src/components/PropertyModal";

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
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-100 bg-gray-900 text-white text-sm px-4 py-2 rounded-full shadow-lg pointer-events-none">
      {message}
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────

interface Props {
  property: PropertyCardType;
  onFavouriteChange?: (id: string, favorito: boolean) => void;
  onHiddenChange?: (id: string, oculto: boolean) => void;
}

export default function PropertyCard({ property, onFavouriteChange, onHiddenChange }: Props) {
  const [isFav, setIsFav] = useState(property.favorito);
  const [isHidden, setIsHidden] = useState(property.oculto);
  const [isVisited, setIsVisited] = useState(property.visitado);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [favLoading, setFavLoading] = useState(false);
  const [hideLoading, setHideLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  // Keep local state in sync when the prop changes (e.g. after filter switch)
  useEffect(() => { setIsFav(property.favorito); }, [property.favorito]);
  useEffect(() => { setIsHidden(property.oculto); }, [property.oculto]);
  useEffect(() => { setIsVisited(property.visitado); }, [property.visitado]);

  const handleArticleClick = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("a, button")) return;

    const url = `/properties/${property.source}/${property.id}`;
    if (!isVisited) {
      setIsVisited(true);
      markVisited(property.source, property.id).catch(() => {});
    }
    if (e.ctrlKey || e.metaKey || e.shiftKey) {
      window.open(url, "_blank");
    } else {
      setModalOpen(true);
    }
  };

  function handleModalFavChange(id: string, favorito: boolean) {
    setIsFav(favorito);
    onFavouriteChange?.(id, favorito);
  }

  async function handleFavClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (favLoading) return;

    const next = !isFav;
    setIsFav(next);
    setFavLoading(true);
    try {
      await toggleFavourite(property.source, property.id, next);
      onFavouriteChange?.(property.id, next);
    } catch {
      setIsFav(!next);
      setToastMsg("No se pudo actualizar favorito. Intentá de nuevo.");
    } finally {
      setFavLoading(false);
    }
  }

  async function handleHideClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (hideLoading) return;

    const next = !isHidden;
    setIsHidden(next);
    setHideLoading(true);
    try {
      await toggleHidden(property.source, property.id, next);
      onHiddenChange?.(property.id, next);
    } catch {
      setIsHidden(!next);
      setToastMsg("No se pudo actualizar visibilidad. Intentá de nuevo.");
    } finally {
      setHideLoading(false);
    }
  }

  const { location, details } = property;
  const locationParts = [location.barrio, location.ciudad].filter(Boolean);
  const locationLabel = locationParts.join(" · ");

  return (
    <>
      {toastMsg && (
        <ErrorToast message={toastMsg} onDone={() => setToastMsg(null)} />
      )}

      <PropertyModal
        property={property}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onFavouriteChange={handleModalFavChange}
      />

      <article
        className="rounded-2xl overflow-hidden border border-bd-faint shadow-sm hover:shadow-md transition-shadow group cursor-pointer flex flex-col bg-card"
        onClick={handleArticleClick}
      >
        {/* ── Carousel ── */}
        <div className="relative aspect-4/3 shrink-0">
          <ImageCarousel
            images={property.images}
            alt={property.title ?? "Propiedad"}
            className="h-full"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            showArrowsOnHover
          />

          {/* Source badge */}
          <span
            className="absolute top-2 left-2 z-10 text-xs font-semibold px-2 py-0.5 rounded-full text-white"
            style={{ backgroundColor: SOURCE_COLORS[property.source] }}
          >
            {SOURCE_LABELS[property.source]}
          </span>

          {/* Visited label */}
          {isVisited ? (
            <span className="absolute top-2 right-10 z-10 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full">
              Visto
            </span>
          ) : (
            <span className="absolute top-2 right-10 z-10 bg-primary text-white text-xs px-2 py-0.5 rounded-full">
              Nuevo
            </span>
          )}

          {/* Favourite heart */}
          <button
            onClick={handleFavClick}
            aria-label={isFav ? "Quitar de favoritos" : "Agregar a favoritos"}
            className="absolute top-2 right-2 z-10 p-1.5 rounded-full transition-transform active:scale-90 cursor-pointer"
            style={{ filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.5))" }}
          >
            <Heart
              className={`w-5 h-5 transition-colors ${isFav ? "fill-primary stroke-primary" : "fill-none stroke-white"}`}
            />
          </button>

          {/* Hide button */}
          <button
            onClick={handleHideClick}
            aria-label={isHidden ? "Mostrar propiedad" : "Ocultar propiedad"}
            className="absolute top-10 right-2 z-10 p-1.5 rounded-full transition-transform active:scale-90 cursor-pointer"
            style={{ filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.5))" }}
          >
            <EyeOff
              className={`w-5 h-5 transition-colors ${isHidden ? "fill-slate-300 stroke-slate-300" : "fill-none stroke-white"}`}
            />
          </button>
        </div>

        {/* ── Info ── */}
        <div className="p-3 flex flex-col gap-1.5 flex-1">
          {property.title && (
            <p className="text-sm font-semibold text-tx truncate" title={property.title}>
              {property.title}
            </p>
          )}

          <div className="flex items-baseline flex-wrap gap-x-2">
            <span className="text-lg font-bold text-tx">
              {property.priceUsd != null
                ? formatUsd(property.priceUsd)
                : "Precio a consultar"}
            </span>
          </div>
          {property.expenses != null && (
            <p className="text-xs text-tx-3">
              Expensas: $ {formatArs(property.expenses)} ARS / mes
            </p>
          )}

          {locationLabel && (
            <div className="flex items-center gap-1 text-sm text-tx-2">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{locationLabel}</span>
            </div>
          )}

          <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-sm text-tx-2">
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

          <FlagPills flags={property.flags} compact className="min-h-7" />

          <div className="flex items-end justify-between gap-2 mt-auto pt-1">
            {property.description ? (
              <p
                className="text-xs text-tx-3 flex-1 min-w-0"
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
              className="shrink-0 text-xs font-medium text-primary hover:underline transition-colors"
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
