import type { GeoDataSource } from "./geo-data-source";
import { mockDataSource } from "./mock/mock-source";

/**
 * Single composition point. Add `rest-source.ts` / `ws-source.ts` implementing
 * `GeoDataSource` and select via NEXT_PUBLIC_DATA_SOURCE.
 */
export const geoData: GeoDataSource = mockDataSource;
