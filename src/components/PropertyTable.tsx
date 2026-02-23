"use client";

import { useCallback, useRef, useState } from "react";
import { ExternalLink, ChevronUp, ChevronDown } from "lucide-react";
import type { PropertyCard, FlagsManual } from "@/src/types/property";
import { saveNotes } from "@/src/lib/api";
import ImageCarousel from "@/src/components/ImageCarousel";

// ── Helpers ───────────────────────────────────────────────────────────────────

const DASH = "—";

/** Format a nullable number for table display (shows dash when null) */
function n(v: number | null): string {
  if (v == null) return DASH;
  return v.toLocaleString("es-AR");
}

function bool(v: boolean): string {
  return v ? "✓" : DASH;
}

// ── Sort helpers ──────────────────────────────────────────────────────────────

type SortableKey =
  | "direccion"
  | "barrio"
  | "priceUsd"
  | "expenses"
  | "usdPerM2"
  | "superficieCubierta"
  | "superficieTotal"
  | "dormitorios"
  | "banos"
  | "antiguedad"
  | "piso";

type SortDir = "asc" | "desc";

function getSortValue(
  p: PropertyCard,
  key: SortableKey,
): string | number | null {
  switch (key) {
    case "direccion":
      return p.location.direccion;
    case "barrio":
      return p.location.barrio;
    case "priceUsd":
      return p.priceUsd;
    case "expenses":
      return p.expenses;
    case "usdPerM2":
      return p.priceUsd != null && p.details.superficieCubierta
        ? Math.round(p.priceUsd / p.details.superficieCubierta)
        : null;
    case "superficieCubierta":
      return p.details.superficieCubierta;
    case "superficieTotal":
      return p.details.superficieTotal;
    case "dormitorios":
      return p.details.dormitorios;
    case "banos":
      return p.details.banos;
    case "antiguedad":
      return p.details.antiguedad;
    case "piso":
      return p.details.piso;
  }
}

function doSort(
  props: PropertyCard[],
  key: SortableKey,
  dir: SortDir,
): PropertyCard[] {
  return [...props].sort((a, b) => {
    const va = getSortValue(a, key);
    const vb = getSortValue(b, key);
    if (va == null && vb == null) return 0;
    if (va == null) return 1;
    if (vb == null) return -1;
    const cmp = va < vb ? -1 : va > vb ? 1 : 0;
    return dir === "asc" ? cmp : -cmp;
  });
}

// ── Component ─────────────────────────────────────────────────────────────────

interface Props {
  properties: PropertyCard[];
}

export default function PropertyTable({ properties }: Props) {
  const [sortKey, setSortKey] = useState<SortableKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  // Optimistic overrides for editable columns
  const [overrides, setOverrides] = useState<
    Map<string, { flagsManual?: FlagsManual; comentarios?: string | null }>
  >(new Map());

  // Keys for which the "saved ✓" indicator is showing
  const [savedSet, setSavedSet] = useState<Set<string>>(new Set());
  const timerRefs = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map(),
  );

  function rowKey(p: PropertyCard) {
    return `${p.source}-${p.id}`;
  }

  function effective(p: PropertyCard) {
    const ov = overrides.get(rowKey(p));
    return {
      flagsManual: ov?.flagsManual ?? p.flagsManual,
      comentarios:
        ov?.comentarios !== undefined ? ov.comentarios : p.comentarios,
    };
  }

  function patchOverride(
    p: PropertyCard,
    patch: { flagsManual?: FlagsManual; comentarios?: string | null },
  ) {
    setOverrides((prev) => {
      const next = new Map(prev);
      next.set(rowKey(p), { ...prev.get(rowKey(p)), ...patch });
      return next;
    });
  }

  const markSaved = useCallback((key: string) => {
    setSavedSet((prev) => new Set(prev).add(key));
    const existing = timerRefs.current.get(key);
    if (existing) clearTimeout(existing);
    const t = setTimeout(() => {
      setSavedSet((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
      timerRefs.current.delete(key);
    }, 1500);
    timerRefs.current.set(key, t);
  }, []);

  function handleSortClick(key: SortableKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  async function handleFlagChange(
    p: PropertyCard,
    field: keyof FlagsManual,
    value: boolean,
  ) {
    const prev = effective(p).flagsManual;
    const next: FlagsManual = { ...prev, [field]: value };
    patchOverride(p, { flagsManual: next });
    try {
      await saveNotes(p.source, p.id, { flagsManual: next });
    } catch {
      patchOverride(p, { flagsManual: prev });
    }
  }

  async function handleComentariosSave(p: PropertyCard, value: string) {
    const key = rowKey(p);
    const prev = effective(p).comentarios ?? "";
    if (value === prev) return;
    patchOverride(p, { comentarios: value });
    try {
      await saveNotes(p.source, p.id, { comentarios: value });
      markSaved(key);
    } catch {
      patchOverride(p, { comentarios: p.comentarios });
    }
  }

  const sorted = sortKey ? doSort(properties, sortKey, sortDir) : properties;

  // ── Column header helper ───────────────────────────────────────────────────

  type ThAlign = "left" | "center" | "right";

  function sortIcon(k: SortableKey) {
    if (sortKey !== k)
      return <span className="opacity-25 text-[10px] ml-0.5">⇅</span>;
    return sortDir === "asc" ? (
      <ChevronUp className="w-3 h-3 ml-0.5 inline-block" />
    ) : (
      <ChevronDown className="w-3 h-3 ml-0.5 inline-block" />
    );
  }

  function th(
    label: string,
    opts: {
      sort?: SortableKey;
      editable?: boolean;
      align?: ThAlign;
      cls?: string;
    } = {},
  ) {
    const { sort, editable, align = "left", cls = "" } = opts;
    const isActive = sort && sortKey === sort;
    return (
      <th
        className={[
          "px-3 py-2 text-xs font-semibold whitespace-nowrap select-none border-b border-bd-faint",
          editable ? "bg-accent" : "bg-subtle",
          sort ? "cursor-pointer hover:text-tx" : "",
          isActive ? "text-primary" : "text-tx-3",
          align === "center"
            ? "text-center"
            : align === "right"
              ? "text-right"
              : "text-left",
          cls,
        ]
          .filter(Boolean)
          .join(" ")}
        onClick={sort ? () => handleSortClick(sort) : undefined}
      >
        {editable && <span className="mr-0.5 opacity-50 text-[11px]">✏</span>}
        {label}
        {sort && sortIcon(sort)}
      </th>
    );
  }

  // Sticky column left positions:
  //   Col 1 (Link):   w-9    =  36px → left-0
  //   Col 2 (Images): w-[140px]      → left-9    (36)
  //   Col 3 (Lugar):  w-40   = 160px → left-[176px] (36+140)
  //   Col 4 (Barrio): w-28   = 112px → left-[336px] (36+140+160)
  const stickyTh = "sticky z-20";
  const stickyTd = "sticky z-10";
  const col1 = "w-9 left-0 border-r border-bd-faint";
  const colImg = "w-[140px] left-9 border-r border-bd-faint";
  const col2 = "w-40 left-[176px] border-r border-bd-faint";
  const col3 =
    "w-28 left-[336px] border-r border-bd-faint shadow-[2px_0_4px_-2px_var(--bd-strong)]";

  return (
    <div className="overflow-x-auto rounded-xl border border-bd-faint">
      <table className="border-collapse text-xs min-w-max">
        <thead>
          <tr>
            {/* ── Sticky columns ── */}
            {th("Link", { cls: `${stickyTh} ${col1}` })}
            {th("Fotos", { cls: `${stickyTh} ${colImg}` })}
            {th("Lugar", { sort: "direccion", cls: `${stickyTh} ${col2}` })}
            {th("Barrio", { sort: "barrio", cls: `${stickyTh} ${col3}` })}
            {/* ── Numeric / text columns ── */}
            {th("Precio (USD)", { sort: "priceUsd", align: "right", cls: "w-28" })}
            {th("Expensas (ARS)", { sort: "expenses", align: "right", cls: "w-28" })}
            {th("USD/m²", { sort: "usdPerM2", align: "right", cls: "w-24" })}
            {th("m² cub", { sort: "superficieCubierta", align: "right", cls: "w-20" })}
            {th("m² tot", { sort: "superficieTotal", align: "right", cls: "w-20" })}
            {th("Dorm", { sort: "dormitorios", align: "center", cls: "w-14" })}
            {th("Baños", { sort: "banos", align: "center", cls: "w-14" })}
            {th("Antigüedad", { sort: "antiguedad", align: "right", cls: "w-28" })}
            {th("Piso", { sort: "piso", align: "center", cls: "w-14" })}
            {/* ── Flag columns ── */}
            {th("🚗", { align: "center", cls: "w-10" })}
            {th("Balcón", { align: "center", cls: "w-16" })}
            {th("Patio", { align: "center", cls: "w-14" })}
            {th("Apto Crédito", { align: "center", cls: "w-24" })}
            {/* ── Editable columns ── */}
            {th("Cocina Grande", { editable: true, align: "center", cls: "w-28" })}
            {th("Necesita Remodelar", { editable: true, align: "center", cls: "w-40" })}
            {th("Tiene Plaza Cerca", { editable: true, align: "center", cls: "w-36" })}
            {th("Comentarios", { editable: true, cls: "w-56" })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((p, i) => {
            const key = rowKey(p);
            const { flagsManual, comentarios } = effective(p);
            const usdPerM2 =
              p.priceUsd != null && p.details.superficieCubierta
                ? Math.round(p.priceUsd / p.details.superficieCubierta)
                : null;
            const stripe = i % 2 === 0 ? "bg-surface" : "bg-subtle";

            return (
              <tr key={key} className={`${stripe} border-b border-bd-faint h-20`}>
                {/* 1. Link */}
                <td className={`${stickyTd} px-2 text-center ${col1} ${stripe}`}>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Ver propiedad"
                    className="text-primary hover:opacity-75 inline-flex"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </td>

                {/* 2. Images */}
                <td className={`${stickyTd} p-0 ${colImg} ${stripe}`}>
                  <ImageCarousel
                    images={p.images}
                    alt={p.title ?? "Propiedad"}
                    className="h-20 group"
                    sizes="140px"
                    compact
                    showArrowsOnHover
                  />
                </td>

                {/* 3. Lugar */}
                <td
                  className={`${stickyTd} px-3 max-w-[160px] truncate ${col2} ${stripe} text-tx-2`}
                  title={p.location.direccion ?? undefined}
                >
                  {p.location.direccion ?? DASH}
                </td>

                {/* 4. Barrio */}
                <td
                  className={`${stickyTd} px-3 max-w-[112px] truncate ${col3} ${stripe} text-tx-2`}
                >
                  {p.location.barrio ?? DASH}
                </td>

                {/* 5. Precio */}
                <td className="px-3 text-right text-tx font-medium">
                  {n(p.priceUsd)}
                </td>

                {/* 6. Expensas */}
                <td className="px-3 text-right text-tx-2">
                  {p.expenses != null ? `$${n(p.expenses)}` : DASH}
                </td>

                {/* 7. USD/m² */}
                <td className="px-3 text-right text-tx-2">{n(usdPerM2)}</td>

                {/* 8. m² cub */}
                <td className="px-3 text-right text-tx-2">
                  {n(p.details.superficieCubierta)}
                </td>

                {/* 9. m² tot */}
                <td className="px-3 text-right text-tx-2">
                  {n(p.details.superficieTotal)}
                </td>

                {/* 10. Dorm */}
                <td className="px-3 text-center text-tx-2">
                  {n(p.details.dormitorios)}
                </td>

                {/* 11. Baños */}
                <td className="px-3 text-center text-tx-2">
                  {n(p.details.banos)}
                </td>

                {/* 12. Antigüedad */}
                <td className="px-3 text-right text-tx-2">
                  {n(p.details.antiguedad)}
                </td>

                {/* 13. Piso */}
                <td className="px-3 text-center text-tx-2">
                  {n(p.details.piso)}
                </td>

                {/* 14. Cochera */}
                <td className="px-3 text-center text-tx-2">
                  {bool(p.flags.cochera)}
                </td>

                {/* 15. Balcón */}
                <td className="px-3 text-center text-tx-2">
                  {bool(p.flags.balcon)}
                </td>

                {/* 16. Patio */}
                <td className="px-3 text-center text-tx-2">
                  {bool(p.flags.patio)}
                </td>

                {/* 17. Apto Crédito */}
                <td className="px-3 text-center text-tx-2">
                  {bool(p.flags.aptoCredito)}
                </td>

                {/* 18. Cocina Grande (editable) */}
                <td className="px-3 text-center bg-accent">
                  <input
                    type="checkbox"
                    checked={flagsManual.cocinaGrande}
                    onChange={(e) =>
                      handleFlagChange(p, "cocinaGrande", e.target.checked)
                    }
                    className="cursor-pointer accent-primary"
                  />
                </td>

                {/* 19. Necesita Remodelar (editable) */}
                <td className="px-3 text-center bg-accent">
                  <input
                    type="checkbox"
                    checked={flagsManual.necesitaRemodelar}
                    onChange={(e) =>
                      handleFlagChange(p, "necesitaRemodelar", e.target.checked)
                    }
                    className="cursor-pointer accent-primary"
                  />
                </td>

                {/* 20. Tiene Plaza Cerca (editable) */}
                <td className="px-3 text-center bg-accent">
                  <input
                    type="checkbox"
                    checked={flagsManual.tienePlazaCerca}
                    onChange={(e) =>
                      handleFlagChange(p, "tienePlazaCerca", e.target.checked)
                    }
                    className="cursor-pointer accent-primary"
                  />
                </td>

                {/* 21. Comentarios (editable) */}
                <td className="px-2 bg-accent relative">
                  <input
                    key={`cmt-${key}`}
                    type="text"
                    defaultValue={comentarios ?? ""}
                    onBlur={(e) => handleComentariosSave(p, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter")
                        (e.target as HTMLInputElement).blur();
                    }}
                    placeholder="Agregar nota..."
                    className="w-full bg-transparent text-tx text-xs py-0.5 border-b border-transparent focus:border-bd-strong focus:outline-none placeholder:text-tx-4"
                  />
                  {savedSet.has(key) && (
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-green-500 pointer-events-none">
                      ✓
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
