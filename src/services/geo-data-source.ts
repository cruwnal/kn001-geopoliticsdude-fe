import type {
  ConflictZone,
  EventFilters,
  GeoEvent,
  Page,
  Region,
  TickerItem,
} from "@/types/geopolitics";

/**
 * Data-access contract. UI code depends ONLY on this interface.
 * Swap the mock for REST / WebSocket implementations in `src/services/index.ts`
 * without touching any component.
 */
export interface GeoDataSource {
  /** Cursor-paginated, newest first. */
  getEvents(filters: EventFilters, cursor: string | null, limit: number): Promise<Page<GeoEvent>>;
  /** Bounded snapshot of recent events for map rendering. */
  getMapEvents(filters: EventFilters, limit: number): Promise<readonly GeoEvent[]>;
  getRegions(): Promise<readonly Region[]>;
  getConflictZones(): Promise<readonly ConflictZone[]>;
  getTicker(): Promise<readonly TickerItem[]>;
}
