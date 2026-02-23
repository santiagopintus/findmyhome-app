export function formatArs(value: number): string {
  return value.toLocaleString("es-AR");
}

export function formatUsd(value: number): string {
  return `USD ${value.toLocaleString("es-AR")}`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24),
  );
  if (diffDays === 0) return "hoy";
  if (diffDays === 1) return "ayer";
  if (diffDays < 7) return `hace ${diffDays} días`;
  if (diffDays < 30) return `hace ${Math.floor(diffDays / 7)} sem.`;
  return date.toLocaleDateString("es-AR", { day: "numeric", month: "short" });
}
