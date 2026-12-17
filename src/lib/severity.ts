import type { Severity } from "@/types/geopolitics";

export const SEVERITY_RANK: Record<Severity, number> = {
  info: 0,
  low: 1,
  elevated: 2,
  high: 3,
  critical: 4,
};

interface SeverityMeta {
  label: string;
  /** Full class strings so Tailwind can statically detect them. */
  badge: string;
  /** SVG / canvas fill colour (CSS variable). */
  color: string;
}

export const SEVERITY_META: Record<Severity, SeverityMeta> = {
  critical: {
    label: "CRITICAL",
    badge: "bg-crimson text-white border-crimson",
    color: "var(--crimson)",
  },
  high: {
    label: "HIGH",
    badge: "bg-crimson-soft text-crimson border-crimson/50",
    color: "var(--crimson)",
  },
  elevated: {
    label: "ELEVATED",
    badge: "bg-amber-soft text-amber border-amber/50",
    color: "var(--amber)",
  },
  low: {
    label: "LOW",
    badge: "bg-steel-soft text-steel border-steel/50",
    color: "var(--steel)",
  },
  info: {
    label: "INFO",
    badge: "bg-surface-2 text-ink-muted border-line",
    color: "var(--ink-muted)",
  },
};

/** Compact UTC timestamp, deterministic across server/client: "11 Dec 09:40Z". */
export function formatUtc(iso: string): string {
  const d = new Date(iso);
  const month = d.toLocaleString("en-GB", { month: "short", timeZone: "UTC" });
  const day = String(d.getUTCDate()).padStart(2, "0");
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${day} ${month} ${hh}:${mm}Z`;
}

/** "50.45°N 30.52°E" */
export function formatCoords([lng, lat]: readonly [number, number]): string {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lng >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(2)}°${ns} ${Math.abs(lng).toFixed(2)}°${ew}`;
}
