import { BreakingTicker } from "@/components/layout/breaking-ticker";
import { CommandBar } from "@/components/layout/command-bar";
import { EventFeed } from "@/features/events-feed/components/event-feed";
import { GeoMap } from "@/features/geo-map/components/geo-map";

/** Client-island wrapper kept separate so `app/page.tsx` stays a thin server route. */
export function IntelligenceDashboard() {
  return (
    <div className="flex h-dvh flex-col">
      <CommandBar />
      <BreakingTicker />
      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <section aria-label="Interactive map" className="relative min-h-[40vh] min-w-0 flex-1 border-b border-line lg:border-r lg:border-b-0">
          <GeoMap />
        </section>
        <aside className="h-[50vh] w-full shrink-0 bg-surface lg:h-auto lg:w-[420px]">
          <EventFeed />
        </aside>
      </main>
    </div>
  );
}
