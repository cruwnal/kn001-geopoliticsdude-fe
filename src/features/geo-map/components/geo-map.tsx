"use client";

import dynamic from "next/dynamic";

/** WebGL map is a separate chunk and never rendered on the server. */
export const GeoMap = dynamic(() => import("./map-view").then((m) => m.MapView), {
  ssr: false,
  loading: () => (
    <div className="tabular flex h-full w-full items-center justify-center bg-canvas text-xs text-ink-muted">
      INITIALISING MAP…
    </div>
  ),
});
