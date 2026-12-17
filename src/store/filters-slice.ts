import type { StateCreator } from "zustand";
import type { EventCategory, Severity } from "@/types/geopolitics";
import type { AppStore } from "./index";

export interface FiltersSlice {
  categories: readonly EventCategory[];
  minSeverity: Severity | undefined;
  search: string;
  toggleCategory: (c: EventCategory) => void;
  setMinSeverity: (s: Severity | undefined) => void;
  setSearch: (q: string) => void;
  resetFilters: () => void;
}

export const createFiltersSlice: StateCreator<AppStore, [], [], FiltersSlice> = (set) => ({
  categories: [],
  minSeverity: undefined,
  search: "",
  toggleCategory: (c) =>
    set((s) => ({
      categories: s.categories.includes(c)
        ? s.categories.filter((x) => x !== c)
        : [...s.categories, c],
    })),
  setMinSeverity: (minSeverity) => set({ minSeverity }),
  setSearch: (search) => set({ search }),
  resetFilters: () => set({ categories: [], minSeverity: undefined, search: "" }),
});
