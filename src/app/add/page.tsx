"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Loader2,
  CheckCircle,
  AlertCircle,
  Home,
  Sparkles,
  RefreshCw,
  Link as LinkIcon,
  Search,
} from "lucide-react";
import Header from "@/src/components/Header";
import Footer from "@/src/components/Footer";
import PropertyCard from "@/src/components/PropertyCard";
import { scrapeProperty, scrapeBatch } from "@/src/lib/api";
import type { BatchScrapeResult } from "@/src/lib/api";
import { PropertyCard as PropertyCardType } from "../../types/property";

// ── Shared styles ────────────────────────────────────────────────────────────

const inputCls =
  "w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent";

const labelCls = "block text-sm font-medium text-gray-700 mb-1.5";

// ── Tab 1: URL scrape ─────────────────────────────────────────────────────────

type UrlResultStatus = "new" | "refreshed" | null;
const SUPPORTED_SITES = ["argenprop", "zonaprop", "remax", "mercadolibre"];

function UrlTab() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [property, setProperty] = useState<PropertyCardType | null>(null);
  const [resultStatus, setResultStatus] = useState<UrlResultStatus>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError(null);
    setProperty(null);
    setResultStatus(null);

    try {
      const { status, property: scraped } = await scrapeProperty(url.trim());
      setProperty(scraped);
      setResultStatus(status === 201 ? "new" : "refreshed");
    } catch (err: unknown) {
      const status = (err as { status?: number }).status;
      if (status === 400) {
        setError(
          "URL no soportada. Usá links de argenprop, zonaprop, remax o mercadolibre.",
        );
      } else {
        setError(
          "No se pudo obtener la propiedad. Verificá que la URL sea correcta.",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="url-input" className={labelCls}>
            URL de la propiedad
          </label>
          <input
            id="url-input"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.zonaprop.com.ar/propiedades/..."
            className={inputCls}
            required
            disabled={loading}
          />
          <p className="text-xs text-gray-400 mt-1.5">
            Sitios soportados:{" "}
            {SUPPORTED_SITES.map((s, i) => (
              <span key={s}>
                <span className="font-medium text-gray-600">{s}</span>
                {i < SUPPORTED_SITES.length - 1 && " · "}
              </span>
            ))}
          </p>
        </div>

        <button
          type="submit"
          disabled={loading || !url.trim()}
          className="flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl text-white font-medium bg-primary transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Importando…
            </>
          ) : (
            "Agregar propiedad"
          )}
        </button>
      </form>

      {error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {property && resultStatus && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700">
            <CheckCircle className="w-5 h-5 shrink-0" />
            <p>
              {resultStatus === "new"
                ? "¡Propiedad agregada exitosamente!"
                : "Propiedad actualizada con los últimos datos."}
            </p>
          </div>
          <PropertyCard property={property} />
          <Link
            href="/"
            className="text-center text-sm font-medium text-primary hover:underline"
          >
            ← Ver todas las propiedades
          </Link>
        </div>
      )}
    </div>
  );
}

// ── Batch loading state ───────────────────────────────────────────────────────

function BatchLoader({ onCancel }: { onCancel: () => void }) {
  const [seconds, setSeconds] = useState(0);
  const MAX_SECONDS = 90;

  useEffect(() => {
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  // Fake progress: fills to ~90% over 90s, then stays
  const pct = Math.min((seconds / MAX_SECONDS) * 90, 90);

  return (
    <div className="flex flex-col items-center gap-6 py-10 text-center">
      {/* Animated house illustration */}
      <div className="relative">
        <div className="w-20 h-20 rounded-2xl flex items-center justify-center animate-pulse bg-[#fff0f3]">
          <Home className="w-10 h-10 text-primary" strokeWidth={1.5} />
        </div>
        <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-1 shadow">
          <Search className="w-4 h-4 text-primary" />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold text-gray-900">
          Buscando propiedades…
        </h2>
        <p className="text-sm text-gray-500 max-w-xs">
          Consultando 4 sitios en simultáneo. Esto puede tardar hasta 2 minutos.
        </p>
      </div>

      {/* Fake progress bar */}
      <div className="w-full max-w-xs">
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-primary transition-all duration-1000"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-1.5 text-right">{seconds}s…</p>
      </div>

      <button
        onClick={onCancel}
        className="text-sm text-gray-500 border border-gray-300 rounded-full px-5 py-2 hover:bg-gray-50 transition-colors"
      >
        Cancelar
      </button>
    </div>
  );
}

// ── Batch results ─────────────────────────────────────────────────────────────

function BatchResults({ result }: { result: BatchScrapeResult }) {
  const hasNew = result.total_inserted > 0;
  const hasUpdated = result.total_updated > 0;
  const hasErrors = result.errors.length > 0;

  return (
    <div className="flex flex-col gap-8">
      {/* Non-blocking error warning */}
      {hasErrors && (hasNew || hasUpdated) && (
        <div className="flex items-start gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-xl text-sm text-yellow-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Algunos sitios tuvieron errores:</p>
            <ul className="mt-1 list-disc list-inside text-xs text-yellow-700 space-y-0.5">
              {result.errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Total error state: no results */}
      {!hasNew && !hasUpdated && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p>No se encontraron propiedades.</p>
            {hasErrors && (
              <>
                <p className="font-medium mt-1">Errores:</p>
                <ul className="mt-0.5 list-disc list-inside text-xs space-y-0.5">
                  {result.errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      )}

      {/* New listings */}
      {hasNew && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-green-600" />
            <h2 className="text-base font-semibold text-green-700">
              {result.total_inserted}{" "}
              {result.total_inserted === 1
                ? "propiedad nueva"
                : "propiedades nuevas"}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {result.inserted.map((p) => (
              <PropertyCard key={`${p.source}-${p.id}`} property={p} />
            ))}
          </div>
        </section>
      )}

      {/* Updated listings */}
      {hasUpdated && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-semibold text-blue-700">
              {result.total_updated}{" "}
              {result.total_updated === 1
                ? "propiedad actualizada"
                : "propiedades actualizadas"}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {result.updated.map((p) => (
              <PropertyCard key={`${p.source}-${p.id}`} property={p} />
            ))}
          </div>
        </section>
      )}

      {(hasNew || hasUpdated) && (
        <Link
          href="/"
          className="text-center text-sm font-medium text-primary hover:underline"
        >
          ← Ver todas las propiedades
        </Link>
      )}
    </div>
  );
}

// ── Tab 2: Batch search ───────────────────────────────────────────────────────

function BatchTab() {
  const [barrios, setBarrios] = useState(
    "Belgrano, Núñez, Saavedra, Villa Urquiza",
  );
  const [precioMin, setPrecioMin] = useState("100000");
  const [precioMax, setPrecioMax] = useState("175000");
  const [dormitoriosMin, setDormitoriosMin] = useState("3");
  const [superficieCubiertaMin, setSuperficieCubiertaMin] = useState("0");
  const [parkingMin, setParkingMin] = useState("1");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BatchScrapeResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  function handleCancel() {
    abortRef.current?.abort();
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    const controller = new AbortController();
    abortRef.current = controller;

    const neighborhoods = barrios
      .split(",")
      .map((b) => b.trim())
      .filter(Boolean);

    try {
      const data = await scrapeBatch(
        {
          neighborhoods,
          precioMin: Number(precioMin),
          precioMax: Number(precioMax),
          dormitoriosMin: Number(dormitoriosMin),
          superficieCubiertaMin: Number(superficieCubiertaMin),
          parkingMin: Number(parkingMin),
        },
        controller.signal,
      );
      setResult(data);
    } catch (err: unknown) {
      if ((err as { name?: string }).name === "AbortError") return;
      setError(
        "No se pudo iniciar la búsqueda. Verificá que la API esté activa.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <BatchLoader onCancel={handleCancel} />;
  }

  if (result) {
    return <BatchResults result={result} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-gray-500">
        Buscá propiedades en múltiples sitios simultáneamente. La búsqueda puede
        tardar hasta 2 minutos.
      </p>

      {error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="flex flex-col gap-2">
            <p>{error}</p>
            <button
              onClick={() => setError(null)}
              className="self-start text-xs font-medium underline"
            >
              Reintentar
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div>
          <label htmlFor="barrios-input" className={labelCls}>
            Barrios{" "}
            <span className="font-normal text-gray-400">
              (separados por coma)
            </span>
          </label>
          <input
            id="barrios-input"
            type="text"
            value={barrios}
            onChange={(e) => setBarrios(e.target.value)}
            placeholder="Belgrano, Núñez, Saavedra"
            className={inputCls}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="precio-min-input" className={labelCls}>
              Precio mínimo (USD)
            </label>
            <input
              id="precio-min-input"
              type="number"
              value={precioMin}
              onChange={(e) => setPrecioMin(e.target.value)}
              min={0}
              className={inputCls}
              required
            />
          </div>
          <div>
            <label htmlFor="precio-max-input" className={labelCls}>
              Precio máximo (USD)
            </label>
            <input
              id="precio-max-input"
              type="number"
              value={precioMax}
              onChange={(e) => setPrecioMax(e.target.value)}
              min={0}
              className={inputCls}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label htmlFor="dormitorios-min-input" className={labelCls}>
              Dormitorios mínimos
            </label>
            <input
              id="dormitorios-min-input"
              type="number"
              value={dormitoriosMin}
              onChange={(e) => setDormitoriosMin(e.target.value)}
              min={0}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="superficie-cubierta-min-input" className={labelCls}>
              Sup. cubierta mín. (m²)
            </label>
            <input
              id="superficie-cubierta-min-input"
              type="number"
              value={superficieCubiertaMin}
              onChange={(e) => setSuperficieCubiertaMin(e.target.value)}
              min={0}
              placeholder="0 = sin filtro"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="parking-min-input" className={labelCls}>
              Cocheras mínimas
            </label>
            <input
              id="parking-min-input"
              type="number"
              value={parkingMin}
              onChange={(e) => setParkingMin(e.target.value)}
              min={0}
              className={inputCls}
            />
          </div>
        </div>

        <button
          type="submit"
          className="flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl text-white font-medium bg-primary transition-opacity"
        >
          <Search className="w-4 h-4" />
          Iniciar búsqueda
        </button>
      </form>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

type AddTab = "url" | "batch";

export default function AddPage() {
  const [activeTab, setActiveTab] = useState<AddTab>("url");

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 py-10 flex flex-col gap-6">
        <h1 className="text-2xl font-bold text-gray-900">Agregar propiedad</h1>

        {/* Tab bar */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab("url")}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "url"
                ? "border-b-primary text-primary"
                : "border-b-transparent text-gray-500"
            }`}
          >
            <LinkIcon className="w-4 h-4" />
            URL
          </button>
          <button
            onClick={() => setActiveTab("batch")}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "batch"
                ? "border-b-primary text-primary"
                : "border-b-transparent text-gray-500"
            }`}
          >
            <Search className="w-4 h-4" />
            Búsqueda masiva
          </button>
        </div>

        {/* Tab content */}
        {activeTab === "url" ? <UrlTab /> : <BatchTab />}
      </main>

      <Footer />
    </div>
  );
}
