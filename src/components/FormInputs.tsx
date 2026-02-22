"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export const inputCls =
  "w-full border border-bd-strong rounded-lg px-3 py-2 text-sm text-tx focus:outline-none focus:ring-2 focus:ring-primary bg-surface";

// ── FilterInput ───────────────────────────────────────────────────────────────

export interface FilterInputProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onCommit?: (v: string) => void;
  type?: "text" | "number";
  placeholder?: string;
  min?: number;
  minWidth?: string;
  required?: boolean;
}

export const FilterInput = memo(function FilterInput({
  label,
  value,
  onChange,
  onCommit,
  type = "text",
  placeholder,
  min,
  minWidth = "min-w-35",
  required,
}: FilterInputProps) {
  return (
    <div className={`flex flex-col gap-1 flex-1 ${minWidth}`}>
      <label className="text-xs font-medium text-tx-2">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={(e) => onCommit?.(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onCommit?.((e.target as HTMLInputElement).value);
          }
        }}
        placeholder={placeholder}
        min={min}
        required={required}
        className={inputCls}
      />
    </div>
  );
});

// ── MultiSelect ───────────────────────────────────────────────────────────────

export interface MultiSelectProps {
  label: string;
  options: { value: string; label: string }[];
  value: string[];
  onChange: (v: string[]) => void;
  placeholder: string;
  minWidth?: string;
}

export const MultiSelect = memo(function MultiSelect({
  label,
  options,
  value,
  onChange,
  placeholder,
  minWidth = "min-w-35",
}: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const displayText =
    value.length === 0
      ? placeholder
      : value
          .map((v) => options.find((o) => o.value === v)?.label ?? v)
          .join(", ");

  const toggle = useCallback(
    (optValue: string) => {
      const next = value.includes(optValue)
        ? value.filter((v) => v !== optValue)
        : [...value, optValue];
      onChange(next);
    },
    [value, onChange],
  );

  return (
    <div
      ref={ref}
      className={`flex flex-col gap-1 flex-1 ${minWidth} relative`}
    >
      <span className="text-xs font-medium text-tx-2">{label}</span>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`${inputCls} flex items-center justify-between gap-2 text-left`}
      >
        <span className="truncate">{displayText}</span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-tx-4 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-surface border border-bd rounded-lg shadow-lg z-20 max-h-48 overflow-auto">
          {options.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2.5 px-3 py-2 hover:bg-subtle cursor-pointer text-sm text-tx"
            >
              <input
                type="checkbox"
                checked={value.includes(opt.value)}
                onChange={() => toggle(opt.value)}
                className="accent-primary w-4 h-4 shrink-0"
              />
              {opt.label}
            </label>
          ))}
        </div>
      )}
    </div>
  );
});
