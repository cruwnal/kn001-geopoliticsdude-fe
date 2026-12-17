"use client";

import { useVirtualizer } from "@tanstack/react-virtual";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useAppStore } from "@/store";
import { SEVERITY_LEVELS, type Severity } from "@/types/geopolitics";
import { SEVERITY_META } from "@/lib/severity";
import { cn } from "@/lib/utils";
import { useEventsFeed } from "../hooks/use-events-feed";
import { EventCard } from "./event-card";

const ESTIMATED_ROW = 128;

function SeverityFilter() {
  const minSeverity = useAppStore((s) => s.minSeverity);
  const setMinSeverity = useAppStore((s) => s.setMinSeverity);
  return (
    <div className="flex flex-wrap gap-1" role="group" aria-label="Minimum severity">
      {(["all", ...SEVERITY_LEVELS.slice(1)] as const).map((lvl) => {
        const value: Severity | undefined = lvl === "all" ? undefined : lvl;
        const active = minSeverity === value;
        return (
          <button
            key={lvl}
            type="button"
            aria-pressed={active}
            onClick={() => setMinSeverity(value)}
            className={cn(
              "tabular rounded-sm border px-2 py-0.5 text-[10px] tracking-wider uppercase transition-colors",
              active ? "border-steel bg-steel-soft text-steel" : "border-line text-ink-muted hover:text-ink",
            )}
          >
            {lvl === "all" ? "ALL" : `${SEVERITY_META[lvl].label}+`}
          </button>
        );
      })}
    </div>
  );
}

export function EventFeed() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isPending, isError } = useEventsFeed();
  const selectedEventId = useAppStore((s) => s.selectedEventId);
  const selectEvent = useAppStore((s) => s.selectEvent);

  const events = useMemo(() => data?.pages.flatMap((p) => p.items) ?? [], [data]);
  const total = data?.pages[0]?.total;

  const parentRef = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: events.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ESTIMATED_ROW,
    overscan: 6,
    gap: 8,
    getItemKey: (i) => events[i].id,
  });

  const items = virtualizer.getVirtualItems();
  const lastIndex = items.length ? items[items.length - 1].index : -1;

  // Infinite loading: fetch the next page when the viewport nears the end of the loaded list.
  useEffect(() => {
    if (lastIndex >= events.length - 10 && hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [lastIndex, events.length, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const onSelect = useCallback((id: Parameters<typeof selectEvent>[0]) => selectEvent(id), [selectEvent]);

  return (
    <section aria-label="Live event feed" className="flex h-full min-h-0 flex-col">
      <div className="space-y-2 border-b border-line p-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-base font-semibold">Live Event Feed</h2>
          <span className="tabular text-[11px] text-ink-muted" aria-live="polite">
            {total !== undefined ? `${events.length}/${total.toLocaleString("en-US")}` : "—"}
          </span>
        </div>
        <SeverityFilter />
      </div>

      <div ref={parentRef} className="scroll-thin min-h-0 flex-1 overflow-y-auto p-3" role="feed" aria-busy={isPending}>
        {isPending && <p className="tabular text-xs text-ink-muted">Loading feed…</p>}
        {isError && <p className="text-xs text-crimson">Unable to load events.</p>}
        {!isPending && !isError && events.length === 0 && (
          <p className="text-xs text-ink-muted">No events match the current filters.</p>
        )}

        <div style={{ height: virtualizer.getTotalSize(), position: "relative", width: "100%" }}>
          {items.map((v) => (
            <div
              key={v.key}
              data-index={v.index}
              ref={virtualizer.measureElement}
              role="article"
              style={{ position: "absolute", top: 0, left: 0, width: "100%", transform: `translateY(${v.start}px)` }}
            >
              <EventCard event={events[v.index]} selected={events[v.index].id === selectedEventId} onSelect={onSelect} />
            </div>
          ))}
        </div>
        {isFetchingNextPage && <p className="tabular py-2 text-center text-[11px] text-ink-muted">Loading more…</p>}
      </div>
    </section>
  );
}
