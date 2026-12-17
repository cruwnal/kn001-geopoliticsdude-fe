"use client";

import { useQuery } from "@tanstack/react-query";
import type { Feature, FeatureCollection, Point, Polygon } from "geojson";
import type { ExpressionSpecification } from "@maplibre/maplibre-gl-style-spec";
import { Map as MlMap, NavigationControl, setWorkerUrl, type GeoJSONSource, type MapLayerMouseEvent } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useMemo, useRef } from "react";
import { geoData } from "@/services";
import { useAppStore } from "@/store";
import type { ConflictZone, GeoEvent } from "@/types/geopolitics";

/** Token-free vector basemaps (CARTO, attribution rendered by the style). */
const STYLE_DARK = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";
const STYLE_LIGHT = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";

// Worker is copied to /public by scripts/copy-maplibre-worker.mjs (see package.json).
setWorkerUrl("/maplibre-gl-worker.mjs");

const MAP_EVENT_LIMIT = 2000;
const NONE = "__none__";

// Map paint cannot read CSS variables, so mirror the theme palette here.
const C = { crimson: "#EF4444", amber: "#F59E0B", steel: "#38BDF8", muted: "#94A3B8" };

type EventProps = { id: string; severity: string; title: string };
type EventFC = FeatureCollection<Point, EventProps>;
type ZoneFC = FeatureCollection<Polygon, { name: string; severity: string }>;

function toEventFC(events: readonly GeoEvent[]): EventFC {
  return {
    type: "FeatureCollection",
    features: events.map(
      (e): Feature<Point, EventProps> => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: [...e.location.coordinates] },
        properties: { id: e.id, severity: e.severity, title: e.title },
      }),
    ),
  };
}

function toZoneFC(zones: readonly ConflictZone[]): ZoneFC {
  return {
    type: "FeatureCollection",
    features: zones.map(
      (z): Feature<Polygon, { name: string; severity: string }> => ({
        type: "Feature",
        geometry: { type: "Polygon", coordinates: z.geometry.coordinates.map((ring) => ring.map((p) => [p[0], p[1]])) },
        properties: { name: z.name, severity: z.severity },
      }),
    ),
  };
}

const severityColor = [
  "match",
  ["get", "severity"],
  "critical", C.crimson,
  "high", C.crimson,
  "elevated", C.amber,
  "low", C.steel,
  C.muted,
] satisfies ExpressionSpecification;

export function MapView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);

  const theme = useAppStore((s) => s.theme);
  const selectedEventId = useAppStore((s) => s.selectedEventId);
  const selectedRegionId = useAppStore((s) => s.selectedRegionId);
  const selectEvent = useAppStore((s) => s.selectEvent);
  const selectRegion = useAppStore((s) => s.selectRegion);

  const { data: events = [] } = useQuery({
    queryKey: ["map-events", selectedRegionId],
    queryFn: () => geoData.getMapEvents({ regionIds: selectedRegionId ? [selectedRegionId] : undefined }, MAP_EVENT_LIMIT),
    refetchInterval: 20_000,
  });
  const { data: zones = [] } = useQuery({ queryKey: ["zones"], queryFn: () => geoData.getConflictZones(), staleTime: 5 * 60_000 });
  const { data: regions = [] } = useQuery({ queryKey: ["regions"], queryFn: () => geoData.getRegions(), staleTime: 5 * 60_000 });

  const eventFC = useMemo(() => toEventFC(events), [events]);
  const zoneFC = useMemo(() => toZoneFC(zones), [zones]);

  // Latest values for callbacks that outlive a render (style reloads).
  const latest = useRef({ eventFC, zoneFC, selectedEventId: selectedEventId as string | null });
  latest.current = { eventFC, zoneFC, selectedEventId };

  /** Idempotent: (re)creates sources + layers after the initial load and after every setStyle(). */
  const installLayers = useRef((map: MlMap) => {
    const { eventFC, zoneFC, selectedEventId } = latest.current;
    if (map.getSource("events")) return;

    // India's official boundary: hide the basemap's OSM-based country borders and draw
    // the Natural Earth India-perspective borders (J&K, Ladakh, Arunachal Pradesh) instead.
    for (const id of ["boundary_country_outline", "boundary_country_inner"]) {
      if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", "none");
    }
    map.addSource("borders-ind", { type: "geojson", data: "/data/borders-ind.json" });
    const dark = useAppStore.getState().theme === "dark";
    map.addLayer({
      id: "borders-ind-line",
      type: "line",
      source: "borders-ind",
      paint: {
        "line-color": dark ? "#7B8794" : "#B9A9AC",
        "line-width": ["interpolate", ["linear"], ["zoom"], 1, 0.6, 3, 1, 6, 1.6],
      },
    });

    map.addSource("zones", { type: "geojson", data: zoneFC });
    map.addSource("events", { type: "geojson", data: eventFC, cluster: true, clusterRadius: 50, clusterMaxZoom: 8 });

    map.addLayer({ id: "zones-fill", type: "fill", source: "zones", paint: { "fill-color": severityColor, "fill-opacity": 0.18 } });
    map.addLayer({ id: "zones-line", type: "line", source: "zones", paint: { "line-color": severityColor, "line-width": 1.2, "line-dasharray": [3, 2] } });

    map.addLayer({
      id: "clusters",
      type: "circle",
      source: "events",
      filter: ["has", "point_count"],
      paint: {
        "circle-color": ["step", ["get", "point_count"], C.steel, 25, C.amber, 100, C.crimson],
        "circle-opacity": 0.85,
        "circle-radius": ["step", ["get", "point_count"], 14, 25, 18, 100, 24],
        "circle-stroke-width": 2,
        "circle-stroke-color": "rgba(255,255,255,0.35)",
      },
    });
    map.addLayer({
      id: "cluster-count",
      type: "symbol",
      source: "events",
      filter: ["has", "point_count"],
      layout: { "text-field": ["get", "point_count_abbreviated"], "text-size": 11, "text-font": ["Montserrat Medium", "Open Sans Bold"] },
      paint: { "text-color": "#0B0F19" },
    });
    map.addLayer({
      id: "event-points",
      type: "circle",
      source: "events",
      filter: ["!", ["has", "point_count"]],
      paint: {
        "circle-color": severityColor,
        "circle-radius": ["match", ["get", "severity"], "critical", 6, "high", 5, 4],
        "circle-stroke-width": 1,
        "circle-stroke-color": "rgba(0,0,0,0.5)",
      },
    });
    map.addLayer({
      id: "event-selected",
      type: "circle",
      source: "events",
      filter: ["==", ["get", "id"], selectedEventId ?? NONE],
      paint: { "circle-radius": 11, "circle-color": "rgba(0,0,0,0)", "circle-stroke-width": 2.5, "circle-stroke-color": "#ffffff" },
    });
  });

  // Create the map once.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = new MlMap({
      container: containerRef.current,
      style: useAppStore.getState().theme === "dark" ? STYLE_DARK : STYLE_LIGHT,
      center: useAppStore.getState().viewport.center as [number, number],
      zoom: useAppStore.getState().viewport.zoom,
      minZoom: 1,
      attributionControl: { compact: true },
    });
    mapRef.current = map;
    map.addControl(new NavigationControl({ showCompass: false }), "bottom-right");

    const install = installLayers.current;
    map.on("style.load", () => install(map));

    map.on("click", "clusters", async (e) => {
      const f = e.features?.[0];
      if (!f) return;
      const src = map.getSource("events") as GeoJSONSource;
      const zoom = await src.getClusterExpansionZoom(f.properties.cluster_id as number);
      map.easeTo({ center: (f.geometry as Point).coordinates as [number, number], zoom });
    });
    map.on("click", "event-points", (e: MapLayerMouseEvent) => {
      const id = e.features?.[0]?.properties?.id as string | undefined;
      if (id) selectEvent(id as Parameters<typeof selectEvent>[0]);
    });
    for (const layer of ["clusters", "event-points"]) {
      map.on("mouseenter", layer, () => (map.getCanvas().style.cursor = "pointer"));
      map.on("mouseleave", layer, () => (map.getCanvas().style.cursor = ""));
    }

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [selectEvent]);

  // Push new data into existing sources. Do NOT gate on isStyleLoaded(): it is false while any
  // source (e.g. borders-ind) is still loading, which silently dropped the update.
  // If the sources don't exist yet, installLayers() reads the latest data when they are created.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    (map.getSource("events") as GeoJSONSource | undefined)?.setData(eventFC);
    (map.getSource("zones") as GeoJSONSource | undefined)?.setData(zoneFC);
  }, [eventFC, zoneFC]);

  // Theme -> basemap style (layers are re-installed on style.load).
  const firstTheme = useRef(true);
  useEffect(() => {
    if (firstTheme.current) {
      firstTheme.current = false;
      return;
    }
    mapRef.current?.setStyle(theme === "dark" ? STYLE_DARK : STYLE_LIGHT);
  }, [theme]);

  // Highlight + fly to selected event.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (map.getLayer("event-selected")) map.setFilter("event-selected", ["==", ["get", "id"], selectedEventId ?? NONE]);
    const ev = selectedEventId ? events.find((e) => e.id === selectedEventId) : undefined;
    if (ev) map.flyTo({ center: [...ev.location.coordinates] as [number, number], zoom: Math.max(map.getZoom(), 5), speed: 1.2 });
  }, [selectedEventId, events]);

  // Region selection -> camera.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const region = regions.find((r) => r.id === selectedRegionId);
    if (region) {
      const [w, s, e, n] = region.bounds;
      map.fitBounds([[w, s], [e, n]], { padding: 40, duration: 900 });
    } else if (selectedRegionId === null) {
      map.flyTo({ center: [20, 30], zoom: 1.5, duration: 900 });
    }
  }, [selectedRegionId, regions]);

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" role="application" aria-label="Interactive world map of recent geopolitical events" />

      <div className="tabular absolute top-3 left-3 z-10 flex flex-wrap gap-1.5">
        <RegionButton active={selectedRegionId === null} onClick={() => selectRegion(null)} label="GLOBAL" />
        {regions.map((r) => (
          <RegionButton key={r.id} active={selectedRegionId === r.id} onClick={() => selectRegion(r.id)} label={r.code} />
        ))}
      </div>

      <div className="tabular absolute bottom-3 left-3 z-10 rounded-sm border border-line bg-surface/80 px-2 py-1 text-[10px] text-ink-muted">
        {events.length.toLocaleString("en-US")} EVENTS · {zones.length} CONFLICT ZONES
      </div>
    </div>
  );
}

function RegionButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-sm border px-2 py-1 text-[10px] tracking-wider ${
        active ? "border-steel bg-steel-soft text-steel" : "border-line bg-surface/80 text-ink-muted hover:text-ink"
      }`}
    >
      {label}
    </button>
  );
}
