"use client";

import { useState } from "react";
import type { PropertyFilters } from "@/app/lib/api";

interface Props {
  onFilter: (filters: PropertyFilters) => void;
}

const FUENTE_OPTIONS = [
  { value: "", label: "Todos los sitios" },
  { value: "argenprop", label: "ArgenProp" },
  { value: "zonaprop", label: "ZonaProp" },
  { value: "remax", label: "RE/MAX" },
  { value: "meli", label: "MercadoLibre" },
];

const AMBIENTES_OPTIONS = [
  { value: "", label: "Cualquier cantidad" },
  { value: "1", label: "1 ambiente" },
  { value: "2", label: "2 ambientes" },
  { value: "3", label: "3 ambientes" },
  { value: "4", label: "4+ ambientes" },
];

const inputCls =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 bg-white";
const focusStyle = { "--tw-ring-color": "#FF385C" } as React.CSSProperties;

export default function FilterBar({ onFilter }: Props) {
  const [barrio, setBarrio] = useState("");
  const [fuente, setFuente] = useState("");
  const [precioMin, setPrecioMin] = useState("");
  const [precioMax, setPrecioMax] = useState("");
  const [ambientes, setAmbientes] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const filters: PropertyFilters = {};
    if (barrio.trim()) filters.barrio = barrio.trim();
    if (fuente) filters.fuente = fuente;
    if (precioMin) filters.precio_min = Number(precioMin);
    if (precioMax) filters.precio_max = Number(precioMax);
    if (ambientes) filters.ambientes = Number(ambientes);
    onFilter(filters);
  }

  function handleReset() {
    setBarrio("");
    setFuente("");
    setPrecioMin("");
    setPrecioMax("");
    setAmbientes("");
    onFilter({});
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap gap-3 items-end"
    >
      {/* Barrio */}
      <div className="flex flex-col gap-1 flex-1 min-w-[140px]">
        <label className="text-xs font-medium text-gray-600">Barrio / ciudad</label>
        <input
          type="text"
          value={barrio}
          onChange={(e) => setBarrio(e.target.value)}
          placeholder="Ej: Palermo"
          className={inputCls}
          style={focusStyle}
        />
      </div>

      {/* Fuente */}
      <div className="flex flex-col gap-1 flex-1 min-w-[140px]">
        <label className="text-xs font-medium text-gray-600">Sitio</label>
        <select
          value={fuente}
          onChange={(e) => setFuente(e.target.value)}
          className={inputCls}
          style={focusStyle}
        >
          {FUENTE_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      {/* Precio min */}
      <div className="flex flex-col gap-1 flex-1 min-w-[110px]">
        <label className="text-xs font-medium text-gray-600">Precio mín (USD)</label>
        <input
          type="number"
          value={precioMin}
          onChange={(e) => setPrecioMin(e.target.value)}
          placeholder="0"
          min={0}
          className={inputCls}
          style={focusStyle}
        />
      </div>

      {/* Precio max */}
      <div className="flex flex-col gap-1 flex-1 min-w-[110px]">
        <label className="text-xs font-medium text-gray-600">Precio máx (USD)</label>
        <input
          type="number"
          value={precioMax}
          onChange={(e) => setPrecioMax(e.target.value)}
          placeholder="∞"
          min={0}
          className={inputCls}
          style={focusStyle}
        />
      </div>

      {/* Ambientes */}
      <div className="flex flex-col gap-1 flex-1 min-w-[140px]">
        <label className="text-xs font-medium text-gray-600">Ambientes</label>
        <select
          value={ambientes}
          onChange={(e) => setAmbientes(e.target.value)}
          className={inputCls}
          style={focusStyle}
        >
          {AMBIENTES_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleReset}
          className="px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Limpiar
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors"
          style={{ backgroundColor: "#FF385C" }}
        >
          Filtrar
        </button>
      </div>
    </form>
  );
}
