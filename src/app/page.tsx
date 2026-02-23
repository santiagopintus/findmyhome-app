"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Home,
  Plus,
  ChevronLeft,
  ChevronRight,
  Heart,
  EyeOff,
  LayoutGrid,
  AlignJustify,
} from "lucide-react";
import Header from "@/src/components/Header";
import PropertyCard from "@/src/components/PropertyCard";
import PropertyTable from "@/src/components/PropertyTable";
import FilterBar from "@/src/components/FilterBar";
import SkeletonCard from "@/src/components/SkeletonCard";
import EmptyState from "@/src/components/EmptyState";
import { getProperties } from "@/src/lib/api";
import type { PropertyListResponse, PropertyFilters } from "@/src/lib/api";
import type { PropertyCard as PropertyCardType } from "@/src/types/property";

const PAGE_SIZE = 20;

type Tab = "todas" | "favoritas" | "ocultas";

type SortOption = "" | "precio_asc" | "precio_desc" | "sup_desc" | "sup_asc";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "", label: "Sin ordenar" },
  { value: "precio_asc", label: "Precio: menor a mayor" },
  { value: "precio_desc", label: "Precio: mayor a menor" },
  { value: "sup_desc", label: "Mayor superficie cubierta" },
  { value: "sup_asc", label: "Menor superficie cubierta" },
];

function sortProperties(results: PropertyCardType[], opt: SortOption): PropertyCardType[] {
  if (!opt) return results;
  return [...results].sort((a, b) => {
    const va = opt.startsWith("precio") ? a.priceUsd : a.details.superficieCubierta;
    const vb = opt.startsWith("precio") ? b.priceUsd : b.details.superficieCubierta;
    if (va == null && vb == null) return 0;
    if (va == null) return 1;
    if (vb == null) return -1;
    const cmp = va - vb;
    return opt.endsWith("desc") ? -cmp : cmp;
  });
}

export default function HomePage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("todas");
  const [filters, setFilters] = useState<PropertyFilters>(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = localStorage.getItem("encontremos-casa-filters");
      if (!raw) return {};
      const s = JSON.parse(raw);
      const f: PropertyFilters = {};
      if (s.barrio) f.barrio = s.barrio;
      if (s.fuentes?.length) f.fuente = s.fuentes;
      if (s.precioMin) f.precio_min = Number(s.precioMin);
      if (s.precioMax) f.precio_max = Number(s.precioMax);
      if (s.ambientes?.length) f.ambientes = s.ambientes.map(Number);
      return f;
    } catch {
      return {};
    }
  });
  const [sort, setSort] = useState<SortOption>("");
  const [view, setView] = useState<"grid" | "table">(() => {
    if (typeof window === "undefined") return "grid";
    return (localStorage.getItem("encontremos-casa-view") as "grid" | "table") ?? "grid";
  });
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PropertyListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProperties = useCallback(
    async (
      currentFilters: PropertyFilters,
      currentTab: Tab,
      currentPage: number,
    ) => {
      setLoading(true);
      setError(null);
      try {
        const result = await getProperties({
          ...currentFilters,
          favorito: currentTab === "favoritas" ? true : undefined,
          oculto: currentTab === "ocultas" ? true : false,
          page: currentPage,
          pageSize: PAGE_SIZE,
        });
        setData(result);
      } catch {
        setError(
          "No se pudieron cargar las propiedades. Verificá que la API esté activa.",
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    fetchProperties(filters, tab, page);
  }, [filters, tab, page, fetchProperties]);

  function handleFilter(newFilters: PropertyFilters) {
    setFilters(newFilters);
    setPage(1);
  }

  function handleTabChange(newTab: Tab) {
    setTab(newTab);
    setPage(1);
  }

  function handleSortChange(newSort: SortOption) {
    setSort(newSort);
    setPage(1);
  }

  function handleViewChange(newView: "grid" | "table") {
    setView(newView);
    localStorage.setItem("encontremos-casa-view", newView);
  }

  function handlePageChange(newPage: number) {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // When a card's favourite is toggled, remove it from the list if we're on the Favoritas tab
  function handleFavouriteChange(id: string, favorito: boolean) {
    if (tab === "favoritas" && !favorito) {
      setData((prev) =>
        prev
          ? {
              ...prev,
              results: prev.results.filter((p) => p.id !== id),
              total: prev.total - 1,
            }
          : prev,
      );
    }
  }

  // When a card is hidden/unhidden, remove it from the current view if needed
  function handleHiddenChange(id: string, oculto: boolean) {
    if (oculto && tab !== "ocultas") {
      // Property was just hidden — remove from todas/favoritas view
      setData((prev) =>
        prev
          ? {
              ...prev,
              results: prev.results.filter((p) => p.id !== id),
              total: prev.total - 1,
            }
          : prev,
      );
    } else if (!oculto && tab === "ocultas") {
      // Property was unhidden — remove from ocultas view
      setData((prev) =>
        prev
          ? {
              ...prev,
              results: prev.results.filter((p) => p.id !== id),
              total: prev.total - 1,
            }
          : prev,
      );
    }
  }

  const sortedResults = useMemo(
    () => sortProperties(data?.results ?? [], sort),
    [data?.results, sort],
  );

  const totalPages = data?.pages ?? 0;

  function getPageNumbers(): (number | "...")[] {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | "...")[] = [1];
    if (page > 3) pages.push("...");
    for (
      let i = Math.max(2, page - 1);
      i <= Math.min(totalPages - 1, page + 1);
      i++
    ) {
      pages.push(i);
    }
    if (page < totalPages - 2) pages.push("...");
    pages.push(totalPages);
    return pages;
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6">
        {/* Filter bar */}
        <FilterBar onFilter={handleFilter} />

        {/* Tab bar + sort + view toggle */}
        <div className="flex items-end justify-between border-b border-bd">
          <div className="flex gap-2">
            <button
              onClick={() => handleTabChange("todas")}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${
                tab === "todas"
                  ? "border-b-primary text-primary"
                  : "border-b-transparent text-tx-3"
              }`}
            >
              Todas
            </button>
            <button
              onClick={() => handleTabChange("favoritas")}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${
                tab === "favoritas"
                  ? "border-b-primary text-primary"
                  : "border-b-transparent text-tx-3"
              }`}
            >
              <Heart
                className={`w-4 h-4 ${tab === "favoritas" ? "fill-primary stroke-primary" : "fill-none stroke-tx-3"}`}
              />
              Favoritas
            </button>
            <button
              onClick={() => handleTabChange("ocultas")}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${
                tab === "ocultas"
                  ? "border-b-primary text-primary"
                  : "border-b-transparent text-tx-3"
              }`}
            >
              <EyeOff
                className={`w-4 h-4 ${tab === "ocultas" ? "stroke-primary" : "stroke-tx-3"}`}
              />
              Ocultas
            </button>
          </div>

          <div className="flex items-center gap-2 mb-1">
            <select
              value={sort}
              onChange={(e) => handleSortChange(e.target.value as SortOption)}
              className="border border-bd-strong rounded-lg px-3 py-1.5 text-sm bg-surface text-tx-2 focus:outline-none focus:ring-2 focus:ring-primary"
              aria-label="Ordenar propiedades"
            >
              {SORT_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>

            <div className="flex rounded-lg border border-bd-strong overflow-hidden">
              <button
                onClick={() => handleViewChange("grid")}
                aria-label="Vista en grilla"
                className={`p-1.5 transition-colors ${
                  view === "grid"
                    ? "bg-primary text-white"
                    : "bg-surface text-tx-3 hover:bg-subtle"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleViewChange("table")}
                aria-label="Vista en tabla"
                className={`p-1.5 transition-colors ${
                  view === "table"
                    ? "bg-primary text-white"
                    : "bg-surface text-tx-3 hover:bg-subtle"
                }`}
              >
                <AlignJustify className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Error state */}
        {error && (
          <div className="text-center py-12 text-red-600 text-sm">{error}</div>
        )}

        {/* Grid */}
        {!error && (
          <>
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {Array.from({ length: PAGE_SIZE }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : data && data.results.length > 0 ? (
              <>
                <p className="text-sm text-tx-3">
                  {data.total.toLocaleString("es-AR")} propiedades encontradas
                </p>
                {view === "table" ? (
                  <PropertyTable properties={sortedResults} />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {sortedResults.map((property) => (
                      <PropertyCard
                        key={`${property.source}-${property.id}`}
                        property={property}
                        onFavouriteChange={handleFavouriteChange}
                        onHiddenChange={handleHiddenChange}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : (
              tab === "favoritas" ? (
                <EmptyState
                  icon={<Heart className="w-16 h-16" strokeWidth={1} />}
                  title="No tenés propiedades guardadas"
                  description="Tocá el corazón en cualquier propiedad para guardarla acá."
                />
              ) : tab === "ocultas" ? (
                <EmptyState
                  icon={<EyeOff className="w-16 h-16" strokeWidth={1} />}
                  title="No tenés propiedades ocultas"
                  description="Tocá el ojo tachado en cualquier propiedad para ocultarla acá."
                />
              ) : (
                <EmptyState
                  icon={<Home className="w-16 h-16" strokeWidth={1} />}
                  title="No se encontraron propiedades"
                  description="Probá con otros filtros o agregá una nueva propiedad."
                />
              )
            )}

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <nav
                className="flex items-center justify-center gap-1 pt-4"
                aria-label="Paginación"
              >
                <button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1}
                  className="p-2 rounded-lg border border-bd-strong hover:bg-subtle disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Página anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {getPageNumbers().map((p, i) =>
                  p === "..." ? (
                    <span
                      key={`ellipsis-${i}`}
                      className="px-2 text-tx-4 text-sm"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => handlePageChange(p as number)}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors border ${
                        p === page
                          ? "bg-primary text-white border-primary"
                          : "border-bd text-tx-2"
                      }`}
                      aria-current={p === page ? "page" : undefined}
                    >
                      {p}
                    </button>
                  ),
                )}

                <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages}
                  className="p-2 rounded-lg border border-bd-strong hover:bg-subtle disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Página siguiente"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </nav>
            )}
          </>
        )}
      </main>

      {/* FAB */}
      <button
        onClick={() => router.push("/add")}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 text-white bg-primary rounded-full shadow-xl px-4 py-3 transition-opacity hover:opacity-90"
        aria-label="Agregar propiedad"
      >
        <Home className="w-5 h-5" />
        <Plus className="w-5 h-5" />
      </button>
    </div>
  );
}
