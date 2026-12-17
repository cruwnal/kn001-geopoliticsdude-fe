import { create } from "zustand";
import { createFiltersSlice, type FiltersSlice } from "./filters-slice";
import { createMapSlice, type MapSlice } from "./map-slice";
import { createTimelineSlice, type TimelineSlice } from "./timeline-slice";
import { createUiSlice, type UiSlice } from "./ui-slice";

export type AppStore = MapSlice & FiltersSlice & TimelineSlice & UiSlice;

/** Global client state only. Server data lives in TanStack Query. */
export const useAppStore = create<AppStore>()((...a) => ({
  ...createMapSlice(...a),
  ...createFiltersSlice(...a),
  ...createTimelineSlice(...a),
  ...createUiSlice(...a),
}));
