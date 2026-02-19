"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import PropertyCard from "@/app/components/PropertyCard";
import { scrapeProperty } from "@/app/lib/api";
import type { PropertyCard as PropertyCardType } from "@/app/types/property";

type ResultStatus = "new" | "refreshed" | null;

const SUPPORTED_SITES = ["argenprop", "zonaprop", "remax", "mercadolibre"];

export default function AddPage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [property, setProperty] = useState<PropertyCardType | null>(null);
  const [resultStatus, setResultStatus] = useState<ResultStatus>(null);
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
        setError("URL no soportada. Usá links de argenprop, zonaprop, remax o mercadolibre.");
      } else {
        setError("No se pudo obtener la propiedad. Verificá que la URL sea correcta.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 py-10 flex flex-col gap-8">

        {/* Heading */}
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-gray-900">Agregar propiedad</h1>
          <p className="text-gray-500 text-sm">
            Pegá la URL de la propiedad y la importamos automáticamente.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="url-input" className="text-sm font-medium text-gray-700">
              URL de la propiedad
            </label>
            <input
              id="url-input"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.zonaprop.com.ar/propiedades/..."
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF385C] focus:border-transparent"
              required
              disabled={loading}
            />
            <p className="text-xs text-gray-400">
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
            className="flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl text-white font-medium transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: "#FF385C" }}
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

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {/* Success */}
        {property && resultStatus && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700">
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
              <p>
                {resultStatus === "new"
                  ? "¡Propiedad agregada exitosamente!"
                  : "Propiedad actualizada con los últimos datos."}
              </p>
            </div>

            <PropertyCard property={property} />

            <Link
              href="/"
              className="text-center text-sm font-medium hover:underline"
              style={{ color: "#FF385C" }}
            >
              ← Ver todas las propiedades
            </Link>
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
}
