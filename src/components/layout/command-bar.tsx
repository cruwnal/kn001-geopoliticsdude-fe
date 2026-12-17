"use client";

import { Globe2, Moon, Radio, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store";

export function CommandBar() {
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-line bg-surface px-4">
      <div className="flex items-center gap-3">
        <Globe2 className="h-5 w-5 text-steel" aria-hidden />
        <span className="font-serif text-lg font-semibold tracking-tight">GeoIntel</span>
        <nav aria-label="Primary" className="ml-6 hidden items-center gap-1 md:flex">
          {["Dashboard", "Briefings", "Countries", "Conflict Zones"].map((label, i) => (
            <a
              key={label}
              href="#"
              aria-current={i === 0 ? "page" : undefined}
              className={
                i === 0
                  ? "rounded-md bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink"
                  : "rounded-md px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-ink"
              }
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
      <div className="flex items-center gap-3">
        <span className="tabular hidden items-center gap-1.5 text-[11px] text-ink-muted sm:flex">
          <Radio className="h-3.5 w-3.5 text-crimson" aria-hidden />
          LIVE
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light reader mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </div>
    </header>
  );
}
