import type { StateCreator } from "zustand";
import type { ISODateString } from "@/types/geopolitics";
import type { AppStore } from "./index";

export interface TimelineSlice {
  /** Position of the timeline scrubber; null = live (now). */
  timelineCursor: ISODateString | null;
  setTimelineCursor: (t: ISODateString | null) => void;
}

export const createTimelineSlice: StateCreator<AppStore, [], [], TimelineSlice> = (set) => ({
  timelineCursor: null,
  setTimelineCursor: (timelineCursor) => set({ timelineCursor }),
});
