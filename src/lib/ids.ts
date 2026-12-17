import type { BriefingId, ConflictZoneId, GeoEventId, RegionId } from "@/types/geopolitics";

/** Brand helpers: the only place where plain strings are cast to domain IDs. */
export const asEventId = (s: string) => s as GeoEventId;
export const asRegionId = (s: string) => s as RegionId;
export const asZoneId = (s: string) => s as ConflictZoneId;
export const asBriefingId = (s: string) => s as BriefingId;
