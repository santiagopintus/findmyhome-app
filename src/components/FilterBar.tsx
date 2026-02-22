"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PropertyFilters } from "@/src/lib/api";
import { FLAGS_CONFIG } from "@/src/lib/constants";
import { FilterInput, MultiSelect } from "@/src/components/FormInputs";

interface Props {
  onFilter: (filters: PropertyFilters) => void;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const FUENTE_OPTIONS = [
  { value: "argenprop", label: "ArgenProp" },
  { value: "zonaprop", label: "ZonaProp" },
  { value: "remax", label: "RE/MAX" },
  { value: "meli", label: "MercadoLibre" },
  { value: "properati", label: "Properati" },
];

const AMBIENTES_OPTIONS = [
  { value: "1", label: "1 ambiente" },
  { value: "2", label: "2 ambientes" },
  { value: "3", label: "3 ambientes" },
  { value: "4", label: "4+ ambientes" },
];

// ── localStorage ──────────────────────────────────────────────────────────────

const LS_KEY = "encontremos-casa-filters";

function loadSaved(): PropertyFilters {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveSaved(filters: PropertyFilters) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(filters));
  } catch {}
}

// ── FilterBar ─────────────────────────────────────────────────────────────────

export default function FilterBar({ onFilter }: Props) {
  // PropertyFilters is the single source of truth — lazy init from localStorage
  const [activeFilters, setActiveFilters] =
    useState<PropertyFilters>(loadSaved);

  // Always-current ref so useCallback handlers never close over stale state
  const filtersRef = useRef(activeFilters);
  useEffect(() => {
    filtersRef.current = activeFilters;
  }, [activeFilters]);

  const applyFilters = useCallback(
    (overrides: Partial<PropertyFilters> = {}) => {
      const next = { ...filtersRef.current, ...overrides };
      saveSaved(next);
      onFilter(next);
    },
    [onFilter],
  );

  const handleBarrioChange = useCallback(
    (v: string) => setActiveFilters((f) => ({ ...f, barrio: v || undefined })),
    [],
  );
  const handleBarrioCommit = useCallback(
    (v: string) => applyFilters({ barrio: v.trim() || undefined }),
    [applyFilters],
  );

  const handleFuentesChange = useCallback(
    (v: string[]) => {
      const fuente = v.length ? v : undefined;
      setActiveFilters((f) => ({ ...f, fuente }));
      applyFilters({ fuente });
    },
    [applyFilters],
  );

  const handlePrecioMinChange = useCallback(
    (v: string) =>
      setActiveFilters((f) => ({
        ...f,
        precio_min: v ? Number(v) : undefined,
      })),
    [],
  );
  const handlePrecioMinCommit = useCallback(
    (v: string) => applyFilters({ precio_min: v ? Number(v) : undefined }),
    [applyFilters],
  );

  const handlePrecioMaxChange = useCallback(
    (v: string) =>
      setActiveFilters((f) => ({
        ...f,
        precio_max: v ? Number(v) : undefined,
      })),
    [],
  );
  const handlePrecioMaxCommit = useCallback(
    (v: string) => applyFilters({ precio_max: v ? Number(v) : undefined }),
    [applyFilters],
  );

  const handleAmbientesChange = useCallback(
    (v: string[]) => {
      const ambientes = v.length ? v.map(Number) : undefined;
      setActiveFilters((f) => ({ ...f, ambientes }));
      applyFilters({ ambientes });
    },
    [applyFilters],
  );

  const handleFlagToggle = useCallback(
    (key: string) => {
      const fc = FLAGS_CONFIG.find((f) => f.key === key)!;
      const current = filtersRef.current;
      const list = fc.exclude
        ? (current.exclude_flags ?? [])
        : (current.flags ?? []);
      const next = list.includes(key)
        ? list.filter((k) => k !== key)
        : [...list, key];
      if (fc.exclude) {
        const exclude_flags = next.length ? next : undefined;
        setActiveFilters((f) => ({ ...f, exclude_flags }));
        applyFilters({ exclude_flags });
      } else {
        const flags = next.length ? next : undefined;
        setActiveFilters((f) => ({ ...f, flags }));
        applyFilters({ flags });
      }
    },
    [applyFilters],
  );

  const handleReset = useCallback(() => {
    setActiveFilters({});
    try {
      localStorage.removeItem(LS_KEY);
    } catch {}
    onFilter({});
  }, [onFilter]);

  const activeFlagKeys = [
    ...(activeFilters.flags ?? []),
    ...(activeFilters.exclude_flags ?? []),
  ];

  return (
    <div className="bg-surface border border-bd rounded-xl p-4 flex flex-col gap-3">
      {/* Main filters row */}
      <div className="flex flex-wrap gap-3 items-end">
        <FilterInput
          label="Barrio / ciudad"
          value={activeFilters.barrio ?? ""}
          onChange={handleBarrioChange}
          onCommit={handleBarrioCommit}
          placeholder="Ej: Palermo"
        />
        <MultiSelect
          label="Sitio"
          options={FUENTE_OPTIONS}
          value={activeFilters.fuente ?? []}
          onChange={handleFuentesChange}
          placeholder="Todos los sitios"
        />
        <FilterInput
          label="Precio mín (USD)"
          value={String(activeFilters.precio_min ?? "")}
          onChange={handlePrecioMinChange}
          onCommit={handlePrecioMinCommit}
          type="number"
          placeholder="0"
          min={0}
          minWidth="min-w-[110px]"
        />
        <FilterInput
          label="Precio máx (USD)"
          value={String(activeFilters.precio_max ?? "")}
          onChange={handlePrecioMaxChange}
          onCommit={handlePrecioMaxCommit}
          type="number"
          placeholder="∞"
          min={0}
          minWidth="min-w-[110px]"
        />
        <MultiSelect
          label="Ambientes"
          options={AMBIENTES_OPTIONS}
          value={(activeFilters.ambientes ?? []).map(String)}
          onChange={handleAmbientesChange}
          placeholder="Cualquier cantidad"
        />

        {/* Limpiar */}
        <div className="flex gap-2 self-end">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 text-sm font-medium text-tx-2 border border-bd-strong rounded-lg hover:bg-subtle transition-colors"
          >
            Limpiar
          </button>
        </div>
      </div>

      {/* Flag toggles row */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-tx-3">
          Características:
        </span>
        {FLAGS_CONFIG.map(({ key, filterLabel, icon, color, exclude }) => {
          const active = activeFlagKeys.includes(key);
          return (
            <button
              key={key}
              type="button"
              onClick={() => handleFlagToggle(key)}
              title={
                exclude
                  ? `Ocultar propiedades con "${key === "porEscalera" ? "Sin ascensor" : key === "reservado" ? "Reservado" : "En construcción"}"`
                  : undefined
              }
              className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-colors"
              style={
                active
                  ? {
                      backgroundColor: color,
                      borderColor: color,
                      color: "white",
                    }
                  : {
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--bd-strong)",
                      color: "var(--tx-2)",
                    }
              }
            >
              <span>{icon}</span>
              {filterLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
