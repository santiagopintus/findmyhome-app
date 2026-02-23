import { DoorOpen, Bed, Bath, Maximize2 } from "lucide-react";
import type { Details } from "@/src/types/property";

interface PropertyDetailsProps {
  details: Details;
  className?: string;
}

export default function PropertyDetails({
  details,
  className = "",
}: PropertyDetailsProps) {
  const rows = [
    details.ambientes != null && {
      icon: <DoorOpen className="w-4 h-4" />,
      label: "Ambientes",
      value: details.ambientes,
    },
    details.dormitorios != null && {
      icon: <Bed className="w-4 h-4" />,
      label: "Dormitorios",
      value: details.dormitorios,
    },
    details.banos != null && {
      icon: <Bath className="w-4 h-4" />,
      label: "Baños",
      value: details.banos,
    },
    details.superficieTotal != null && {
      icon: <Maximize2 className="w-4 h-4" />,
      label: "Sup. total",
      value: `${details.superficieTotal} m²`,
    },
    details.superficieCubierta != null && {
      icon: <Maximize2 className="w-4 h-4" />,
      label: "Sup. cubierta",
      value: `${details.superficieCubierta} m²`,
    },
  ].filter(Boolean) as {
    icon: React.ReactNode;
    label: string;
    value: React.ReactNode;
  }[];

  if (rows.length === 0) return null;

  return (
    <div
      className={`border border-bd-faint rounded-xl overflow-hidden ${className}`}
    >
      {rows.map((row, i) => (
        <div
          key={row.label}
          className={`flex items-center justify-between px-4 py-3 text-sm ${
            i < rows.length - 1 ? "border-b border-bd-faint" : ""
          }`}
        >
          <span className="flex items-center gap-2 text-tx-3">
            {row.icon}
            {row.label}
          </span>
          <span className="font-semibold text-tx">{row.value}</span>
        </div>
      ))}
    </div>
  );
}
