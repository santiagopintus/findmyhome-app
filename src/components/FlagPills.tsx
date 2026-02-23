import type { Flags } from "@/src/types/property";
import { FLAGS_CONFIG } from "@/src/lib/constants";

interface FlagPillsProps {
  flags: Flags;
  /** compact=true uses smaller text and padding (for property cards) */
  compact?: boolean;
  className?: string;
}

export default function FlagPills({
  flags,
  compact = false,
  className = "",
}: FlagPillsProps) {
  const activeFlags = FLAGS_CONFIG.filter(({ key }) => flags[key]);

  if (activeFlags.length === 0) return null;

  const pillCls = compact
    ? "rounded-full px-2 py-0.5 text-xs font-medium text-white flex items-center gap-1"
    : "flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium text-white";

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {activeFlags.map(({ key, label, color, icon }) => (
        <span key={key} className={pillCls} style={{ backgroundColor: color }}>
          <span>{icon}</span>
          {label}
        </span>
      ))}
    </div>
  );
}
