import type { StateCreator } from "zustand";
import type { AppStore } from "./index";

export type Theme = "dark" | "light";

export interface UiSlice {
  theme: Theme;
  toggleTheme: () => void;
}

export const createUiSlice: StateCreator<AppStore, [], [], UiSlice> = (set) => ({
  theme: "dark",
  toggleTheme: () => set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
});
