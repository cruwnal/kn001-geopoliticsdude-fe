import { SEVERITY_RANK } from "@/lib/severity";
import type { EventFilters, GeoEvent } from "@/types/geopolitics";
import type { GeoDataSource } from "../geo-data-source";
import { MOCK_CONFLICT_ZONES, MOCK_EVENTS, MOCK_REGIONS, MOCK_TICKER } from "./mock-data";

const LATENCY_MS = 120;
const delay = <T>(v: T): Promise<T> => new Promise((r) => setTimeout(() => r(v), LATENCY_MS));

function applyFilters(events: readonly GeoEvent[], f: EventFilters): GeoEvent[] {
  const q = f.search?.trim().toLowerCase();
  return events.filter((e) => {
    if (f.regionIds?.length && !f.regionIds.includes(e.location.regionId)) return false;
    if (f.categories?.length && !f.categories.includes(e.category)) return false;
    if (f.minSeverity && SEVERITY_RANK[e.severity] < SEVERITY_RANK[f.minSeverity]) return false;
    if (f.from && e.occurredAt < f.from) return false;
    if (f.to && e.occurredAt > f.to) return false;
    if (q && !`${e.title} ${e.location.placeName}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

export const mockDataSource: GeoDataSource = {
  async getEvents(filters, cursor, limit) {
    const filtered = applyFilters(MOCK_EVENTS, filters);
    const start = cursor ? Number.parseInt(cursor, 10) || 0 : 0;
    const items = filtered.slice(start, start + limit);
    const next = start + limit;
    return delay({ items, nextCursor: next < filtered.length ? String(next) : null, total: filtered.length });
  },
  async getMapEvents(filters, limit) {
    return delay(applyFilters(MOCK_EVENTS, filters).slice(0, limit));
  },
  getRegions: () => delay(MOCK_REGIONS),
  getConflictZones: () => delay(MOCK_CONFLICT_ZONES),
  getTicker: () => delay(MOCK_TICKER),
};
