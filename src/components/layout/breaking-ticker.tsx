"use client";

import { useQuery } from "@tanstack/react-query";
import { SEVERITY_META } from "@/lib/severity";
import { geoData } from "@/services";

export function BreakingTicker() {
  const { data } = useQuery({
    queryKey: ["ticker"],
    queryFn: () => geoData.getTicker(),
    refetchInterval: 30_000,
  });

  return (
    <div
      role="marquee"
      aria-label="Breaking geopolitics ticker"
      className="flex h-9 shrink-0 items-stretch overflow-hidden border-b border-line bg-canvas"
    >
      <div className="tabular flex items-center bg-crimson px-3 text-[11px] font-bold tracking-widest text-white">
        BREAKING
      </div>
      <div className="group relative flex-1 overflow-hidden">
        {data && (
          <ul className="animate-ticker flex w-max items-center group-hover:[animation-play-state:paused]">
            {/* Duplicated once so translateX(-50%) loops seamlessly. */}
            {[...data, ...data].map((item, i) => (
              <li
                key={`${item.id}-${i}`}
                aria-hidden={i >= data.length}
                className="flex items-center gap-2 whitespace-nowrap px-5 text-xs"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: SEVERITY_META[item.severity].color }}
                />
                <span className="tabular text-ink-muted">{item.region.toUpperCase()}</span>
                <span className="text-ink">{item.headline}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
