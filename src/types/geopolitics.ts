/**
 * Core domain model for the geopolitics intelligence platform.
 * Pure types only: no runtime imports, so this file is safe for server, client and workers.
 */

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

/** ISO-8601 UTC timestamp, e.g. "2026-12-11T09:42:00Z". */
export type ISODateString = string;

/** ISO 3166-1 alpha-2 country code, e.g. "UA". */
export type CountryCode = string;

/** GeoJSON-ordered coordinate: [longitude, latitude]. */
export type LngLat = readonly [lng: number, lat: number];

/** [west, south, east, north] */
export type BoundingBox = readonly [number, number, number, number];

export type Brand<T, B extends string> = T & { readonly __brand: B };
export type GeoEventId = Brand<string, "GeoEventId">;
export type RegionId = Brand<string, "RegionId">;
export type ConflictZoneId = Brand<string, "ConflictZoneId">;
export type BriefingId = Brand<string, "BriefingId">;

/* ------------------------------------------------------------------ */
/* Severity & categorisation                                           */
/* ------------------------------------------------------------------ */

export const SEVERITY_LEVELS = ["info", "low", "elevated", "high", "critical"] as const;
export type Severity = (typeof SEVERITY_LEVELS)[number];

export const EVENT_CATEGORIES = [
  "armed-conflict",
  "diplomacy",
  "sanctions",
  "economy",
  "cyber",
  "terrorism",
  "humanitarian",
  "election",
  "energy",
  "maritime",
] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export type VerificationStatus = "unverified" | "corroborated" | "confirmed";

/* ------------------------------------------------------------------ */
/* Region                                                              */
/* ------------------------------------------------------------------ */

export interface Region {
  id: RegionId;
  name: string;
  /** Short code used in compact UI, e.g. "MENA". */
  code: string;
  countries: readonly CountryCode[];
  center: LngLat;
  bounds: BoundingBox;
  /** Suggested map zoom when this region is selected. */
  defaultZoom: number;
  /** Aggregate threat level, derived server-side. */
  threatLevel: Severity;
}

/* ------------------------------------------------------------------ */
/* GeoEvent                                                            */
/* ------------------------------------------------------------------ */

export interface EventSource {
  name: string;
  url?: string;
  /** 0-1 editorial reliability weighting. */
  reliability: number;
}

export interface GeoEvent {
  id: GeoEventId;
  title: string;
  summary: string;
  category: EventCategory;
  severity: Severity;
  verification: VerificationStatus;
  occurredAt: ISODateString;
  /** When the platform ingested the event; used for cursor pagination. */
  ingestedAt: ISODateString;
  location: {
    coordinates: LngLat;
    placeName: string;
    country: CountryCode;
    regionId: RegionId;
  };
  actors: readonly string[];
  sources: readonly EventSource[];
  conflictZoneId?: ConflictZoneId;
  /** Optional link to a long-form briefing. */
  briefingId?: BriefingId;
  tags: readonly string[];
}

/* ------------------------------------------------------------------ */
/* ConflictZone                                                        */
/* ------------------------------------------------------------------ */

export type ConflictStatus = "active" | "ceasefire" | "frozen" | "escalating" | "de-escalating";

export interface ConflictZone {
  id: ConflictZoneId;
  name: string;
  status: ConflictStatus;
  severity: Severity;
  regionId: RegionId;
  involvedCountries: readonly CountryCode[];
  startedAt: ISODateString;
  lastUpdatedAt: ISODateString;
  /** GeoJSON polygon ring(s) outlining the zone of control/operations. */
  geometry: {
    type: "Polygon";
    coordinates: readonly (readonly LngLat[])[];
  };
  centroid: LngLat;
  /** Rolling 30-day figures. */
  metrics: {
    eventCount30d: number;
    displacedPersons?: number;
    reportedCasualties?: number;
  };
}

/* ------------------------------------------------------------------ */
/* Briefing                                                            */
/* ------------------------------------------------------------------ */

export interface Citation {
  /** Footnote number rendered inline as [n]. */
  index: number;
  source: string;
  title: string;
  url?: string;
  publishedAt?: ISODateString;
}

export type BriefingBlock =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "paragraph"; text: string; citationIndexes?: readonly number[] }
  | { type: "quote"; text: string; attribution?: string }
  | { type: "keyPoints"; items: readonly string[] };

export interface Briefing {
  id: BriefingId;
  slug: string;
  title: string;
  dek: string;
  author: { name: string; role: string };
  publishedAt: ISODateString;
  updatedAt?: ISODateString;
  readingTimeMinutes: number;
  regionIds: readonly RegionId[];
  relatedEventIds: readonly GeoEventId[];
  classification: "public" | "subscriber";
  body: readonly BriefingBlock[];
  citations: readonly Citation[];
}

/* ------------------------------------------------------------------ */
/* Ticker                                                              */
/* ------------------------------------------------------------------ */

export interface TickerItem {
  id: string;
  headline: string;
  severity: Severity;
  region: string;
  publishedAt: ISODateString;
  eventId?: GeoEventId;
}

/* ------------------------------------------------------------------ */
/* Filters & pagination (shared contract between UI and adapters)      */
/* ------------------------------------------------------------------ */

export interface EventFilters {
  regionIds?: readonly RegionId[];
  categories?: readonly EventCategory[];
  minSeverity?: Severity;
  search?: string;
  from?: ISODateString;
  to?: ISODateString;
}

export interface Page<T> {
  items: readonly T[];
  nextCursor: string | null;
  total?: number;
}

export interface MapViewport {
  center: LngLat;
  zoom: number;
  bearing: number;
  pitch: number;
}
