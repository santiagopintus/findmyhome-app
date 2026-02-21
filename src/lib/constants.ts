import type { PropertyCard } from "@/src/types/property";

export const SOURCE_LABELS: Record<PropertyCard["source"], string> = {
  zonaprop: "ZonaProp",
  argenprop: "ArgenProp",
  remax: "RE/MAX",
  meli: "MercadoLibre",
};

export const SOURCE_COLORS: Record<PropertyCard["source"], string> = {
  argenprop: "#E63946",
  zonaprop: "#2563EB",
  remax: "#DC2626",
  meli: "#F59E0B",
};

/**
 * Unified flag configuration used by PropertyCard, the detail page, and FilterBar.
 *
 * - `label`       — factual state shown on property cards/detail ("Sin ascensor", "En construcción")
 * - `filterLabel` — what the filter toggle represents ("Con ascensor", "No en construcción")
 * - `exclude`     — when true, selecting this filter *excludes* properties that have the flag
 */
export const FLAGS_CONFIG = [
  {
    key: "aptoCredito" as const,
    label: "Apto crédito",
    filterLabel: "Apto crédito",
    icon: "🏦",
    color: "#2563EB",
    exclude: false,
  },
  {
    key: "cochera" as const,
    label: "Cochera",
    filterLabel: "Cochera",
    icon: "🚗",
    color: "#7C3AED",
    exclude: false,
  },
  {
    key: "balcon" as const,
    label: "Balcón",
    filterLabel: "Balcón",
    icon: "🌿",
    color: "#059669",
    exclude: false,
  },
  {
    key: "enConstruccion" as const,
    label: "En construcción",
    filterLabel: "No en construcción",
    icon: "🔨",
    color: "#D97706",
    exclude: true,
  },
  {
    key: "porEscalera" as const,
    label: "Sin ascensor",
    filterLabel: "Con ascensor",
    icon: "🪜",
    color: "#6B7280",
    exclude: true,
  },
] as const;
