import type { StateCreator } from "zustand";
import type { GeoEventId, MapViewport, RegionId } from "@/types/geopolitics";
import type { AppStore } from "./index";

export interface MapSlice {
  viewport: MapViewport;
  selectedRegionId: RegionId | null;
  selectedEventId: GeoEventId | null;
  setViewport: (v: Partial<MapViewport>) => void;
  selectRegion: (id: RegionId | null) => void;
  selectEvent: (id: GeoEventId | null) => void;
}

export const createMapSlice: StateCreator<AppStore, [], [], MapSlice> = (set) => ({
  viewport: { center: [20, 30], zoom: 1.5, bearing: 0, pitch: 0 },
  selectedRegionId: null,
  selectedEventId: null,
  setViewport: (v) => set((s) => ({ viewport: { ...s.viewport, ...v } })),
  selectRegion: (id) => set({ selectedRegionId: id, selectedEventId: null }),
  selectEvent: (id) => set({ selectedEventId: id }),
});
