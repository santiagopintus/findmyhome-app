"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Home, Plus, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import PropertyCard from "@/app/components/PropertyCard";
import FilterBar from "@/app/components/FilterBar";
import SkeletonCard from "@/app/components/SkeletonCard";
import { getProperties } from "@/app/lib/api";
import type { PropertyListResponse, PropertyFilters } from "@/app/lib/api";

const PAGE_SIZE = 20;

type Tab = "todas" | "favoritas";

export default function HomePage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("todas");
  const [filters, setFilters] = useState<PropertyFilters>({});
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PropertyListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProperties = useCallback(
    async (currentFilters: PropertyFilters, currentTab: Tab, currentPage: number) => {
      setLoading(true);
      setError(null);
      try {
        const result = await getProperties({
          ...currentFilters,
          favorito: currentTab === "favoritas" ? true : undefined,
          page: currentPage,
          pageSize: PAGE_SIZE,
        });
        setData(result);
      } catch {
        setError("No se pudieron cargar las propiedades. Verificá que la API esté activa.");
      } finally {
        setLoading(false);
      }
    },
    []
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

  function handlePageChange(newPage: number) {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // When a card's favourite is toggled, remove it from the list if we're on the Favoritas tab
  function handleFavouriteChange(id: string, favorito: boolean) {
    if (tab === "favoritas" && !favorito) {
      setData((prev) =>
        prev
          ? { ...prev, results: prev.results.filter((p) => p.id !== id), total: prev.total - 1 }
          : prev
      );
    }
  }

  const totalPages = data?.pages ?? 0;

  function getPageNumbers(): (number | "...")[] {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | "...")[] = [1];
    if (page > 3) pages.push("...");
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
      pages.push(i);
    }
    if (page < totalPages - 2) pages.push("...");
    pages.push(totalPages);
    return pages;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6">

        {/* Filter bar */}
        <FilterBar onFilter={handleFilter} />

        {/* Tab bar */}
        <div className="flex gap-2 border-b border-gray-200 pb-0">
          <button
            onClick={() => handleTabChange("todas")}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors"
            style={
              tab === "todas"
                ? { borderBottomColor: "#FF385C", color: "#FF385C" }
                : { borderBottomColor: "transparent", color: "#6b7280" }
            }
          >
            Todas
          </button>
          <button
            onClick={() => handleTabChange("favoritas")}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors"
            style={
              tab === "favoritas"
                ? { borderBottomColor: "#FF385C", color: "#FF385C" }
                : { borderBottomColor: "transparent", color: "#6b7280" }
            }
          >
            <Heart
              className="w-4 h-4"
              style={{
                fill: tab === "favoritas" ? "#FF385C" : "none",
                stroke: tab === "favoritas" ? "#FF385C" : "#6b7280",
              }}
            />
            Favoritas
          </button>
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
                <p className="text-sm text-gray-500">
                  {data.total.toLocaleString("es-AR")} propiedades encontradas
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {data.results.map((property) => (
                    <PropertyCard
                      key={`${property.source}-${property.id}`}
                      property={property}
                      onFavouriteChange={handleFavouriteChange}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-24 gap-4 text-gray-400">
                {tab === "favoritas" ? (
                  <>
                    <Heart className="w-16 h-16" strokeWidth={1} />
                    <p className="text-lg font-medium">No tenés propiedades guardadas</p>
                    <p className="text-sm">Tocá el corazón en cualquier propiedad para guardarla acá.</p>
                  </>
                ) : (
                  <>
                    <Home className="w-16 h-16" strokeWidth={1} />
                    <p className="text-lg font-medium">No se encontraron propiedades</p>
                    <p className="text-sm">Probá con otros filtros o agregá una nueva propiedad.</p>
                  </>
                )}
              </div>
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
                  className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Página anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {getPageNumbers().map((p, i) =>
                  p === "..." ? (
                    <span key={`ellipsis-${i}`} className="px-2 text-gray-400 text-sm">…</span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => handlePageChange(p as number)}
                      className="w-9 h-9 rounded-lg text-sm font-medium transition-colors border"
                      style={
                        p === page
                          ? { backgroundColor: "#FF385C", color: "white", borderColor: "#FF385C" }
                          : { borderColor: "#e5e7eb", color: "#374151" }
                      }
                      aria-current={p === page ? "page" : undefined}
                    >
                      {p}
                    </button>
                  )
                )}

                <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages}
                  className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Página siguiente"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </nav>
            )}
          </>
        )}
      </main>

      <Footer />

      {/* FAB */}
      <button
        onClick={() => router.push("/add")}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 text-white rounded-full shadow-xl px-4 py-3 transition-opacity hover:opacity-90"
        style={{ backgroundColor: "#FF385C" }}
        aria-label="Agregar propiedad"
      >
        <Home className="w-5 h-5" />
        <Plus className="w-5 h-5" />
      </button>
    </div>
  );
}
