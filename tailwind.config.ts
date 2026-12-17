import type { Config } from "tailwindcss";

/**
 * "Tactical Editorial" theme.
 * Colours resolve through CSS variables (see src/app/globals.css) so dark / light-reader
 * modes swap with a single class on <html> and no component re-renders.
 */
const config: Config = {
  darkMode: ["class", '[data-theme="dark"]'],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "var(--canvas)",
        surface: "var(--surface)",
        "surface-2": "var(--surface-2)",
        line: "var(--line)",
        ink: "var(--ink)",
        "ink-muted": "var(--ink-muted)",
        crimson: { DEFAULT: "var(--crimson)", soft: "var(--crimson-soft)" },
        amber: { DEFAULT: "var(--amber)", soft: "var(--amber-soft)" },
        steel: { DEFAULT: "var(--steel)", soft: "var(--steel-soft)" },

        // shadcn/ui token aliases
        background: "var(--canvas)",
        foreground: "var(--ink)",
        card: { DEFAULT: "var(--surface)", foreground: "var(--ink)" },
        popover: { DEFAULT: "var(--surface)", foreground: "var(--ink)" },
        primary: { DEFAULT: "var(--steel)", foreground: "var(--canvas)" },
        secondary: { DEFAULT: "var(--surface-2)", foreground: "var(--ink)" },
        muted: { DEFAULT: "var(--surface-2)", foreground: "var(--ink-muted)" },
        accent: { DEFAULT: "var(--surface-2)", foreground: "var(--ink)" },
        destructive: { DEFAULT: "var(--crimson)", foreground: "#ffffff" },
        border: "var(--line)",
        input: "var(--line)",
        ring: "var(--steel)",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        lg: "0.5rem",
        md: "0.375rem",
        sm: "0.25rem",
      },
      keyframes: {
        ticker: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(1)", opacity: "0.7" },
          "100%": { transform: "scale(2.6)", opacity: "0" },
        },
      },
      animation: {
        ticker: "ticker 60s linear infinite",
        "pulse-ring": "pulse-ring 2s ease-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
