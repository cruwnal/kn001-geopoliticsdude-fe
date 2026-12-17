# GeoIntel: Project Documentation

A dark-first, "Tactical Editorial" geopolitics intelligence dashboard. This document describes what is **currently built**, how it is structured, and how to extend it. Planned-but-unbuilt items are listed explicitly in [Section 15](#15-current-status-and-roadmap).

---

## Table of contents

1. [Overview](#1-overview)
2. [Tech stack](#2-tech-stack)
3. [Getting started](#3-getting-started)
4. [Project structure](#4-project-structure)
5. [Architecture](#5-architecture)
6. [Domain model](#6-domain-model-srctypesgeopoliticsts)
7. [Data layer](#7-data-layer-srcservices)
8. [State management](#8-state-management)
9. [Features](#9-features)
10. [Theming and design system](#10-theming-and-design-system)
11. [Performance strategy](#11-performance-strategy)
12. [Security](#12-security)
13. [Build tooling and scripts](#13-build-tooling-and-scripts)
14. [How to extend](#14-how-to-extend)
15. [Current status and roadmap](#15-current-status-and-roadmap)
16. [Known limitations and troubleshooting](#16-known-limitations-and-troubleshooting)

---

## 1. Overview

The app is a split-screen intelligence dashboard:

```
┌──────────────────────────────────────────────────────────────┐
│ Command bar   (logo · navigation · LIVE · theme toggle)      │
├──────────────────────────────────────────────────────────────┤
│ BREAKING  ▸ scrolling ticker of critical/high headlines      │
├──────────────────────────────────────────┬───────────────────┤
│                                          │ Live Event Feed   │
│   Interactive WebGL map                  │ (virtualized,     │
│   · clustered event pins                 │  infinite scroll, │
│   · conflict-zone polygons               │  severity filter) │
│   · region quick-select                  │                   │
└──────────────────────────────────────────┴───────────────────┘
```

Clicking a map pin selects the event in the feed state; clicking a feed card flies the map to the event. Choosing a region on the map filters both the map and the feed.

**All data is currently synthetic mock data** served through an adapter interface, so a real REST/WebSocket backend can be swapped in without touching UI code.

---

## 2. Tech stack

All versions are pinned exactly in `package.json`.

| Concern | Choice | Version |
|---|---|---|
| Framework | Next.js (App Router, Turbopack) | 16.5.1 |
| UI library | React | 19.3.1 |
| Language | TypeScript (strict) | 7.0.2 |
| Styling | Tailwind CSS (v4, via `@tailwindcss/postcss`) | 4.3.5 |
| Component primitives | shadcn-style components (`class-variance-authority`, `clsx`, `tailwind-merge`) | 0.7.1 / 2.1.1 / 3.7.3 |
| Icons | lucide-react | 1.90.0 |
| Client state | Zustand | 5.1.0 |
| Server state | TanStack Query | 5.108.7 |
| List virtualization | @tanstack/react-virtual | 3.14.34 |
| Map renderer | MapLibre GL JS (WebGL) | 6.22.0 |
| Basemap tiles | CARTO vector styles (no API token) | n/a |
| Fonts | Inter, Newsreader, JetBrains Mono (`next/font/google`) | n/a |

Notes:
- **MapLibre instead of Mapbox GL:** Mapbox GL requires an access token. MapLibre is the open-source fork with a near-identical API.
- **Clustering** uses MapLibre's built-in GeoJSON clustering, which runs Supercluster inside the map worker. No separate `supercluster` package is needed.
- **Not installed yet:** Apache ECharts / Tremor, Deck.gl.

---

## 3. Getting started

### Prerequisites
- Node.js 20+ (developed on v24)
- Internet access (Google Fonts and CARTO basemap tiles load from the network)

### Run locally

```powershell
cd geointel
npm.cmd install      # first time only (postinstall copies the map worker)
npm.cmd run dev      # http://127.0.0.1:3000
```

> On Windows PowerShell with script execution disabled, use `npm.cmd` instead of `npm`. Alternatively run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, after which plain `npm` works.

### Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server with hot reload, bound to `127.0.0.1:3000` |
| `npm run build` | Production build |
| `npm run start` | Serve the production build (run `build` first) |
| `npm run typecheck` | `tsc --noEmit` |

### Environment variables

Copy `.env.example` to `.env.local` (git-ignored). Both values are currently unused by code:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Reserved for a future Mapbox GL layer |
| `NEXT_PUBLIC_DATA_SOURCE` | Reserved for selecting `mock` / `rest` / `ws` adapters (the selection is currently hard-wired in `src/services/index.ts`) |

Never commit `.env*` files (except `.env.example`).

---

## 4. Project structure

```
geointel/
├─ package.json              Scripts and pinned dependencies
├─ tsconfig.json             Strict TS, path alias @/* -> src/*
├─ next.config.ts            Security headers, package import optimisation
├─ tailwind.config.ts        Theme tokens (colors, fonts, animations)
├─ postcss.config.mjs        Tailwind v4 PostCSS plugin
├─ components.json           shadcn/ui CLI configuration
├─ .env.example              Documented environment variables
├─ AGENTS.md                 Auto-generated by `next dev` (Next.js agent notes)
├─ scripts/
│  ├─ copy-maplibre-worker.mjs   Copies map worker into /public
│  └─ build-india-borders.mjs    Generates India-perspective border data
├─ public/
│  ├─ maplibre-gl-worker.mjs     (generated, git-ignored) map web worker
│  └─ data/borders-ind.json      Official-India-perspective country borders
└─ src/
   ├─ app/                       Thin routes, layout, global CSS, providers
   │  ├─ layout.tsx
   │  ├─ page.tsx
   │  ├─ providers.tsx
   │  └─ globals.css
   ├─ components/
   │  ├─ ui/                     Reusable primitives: button, badge
   │  └─ layout/                 command-bar, breaking-ticker
   ├─ features/                  One folder per business domain
   │  ├─ dashboard/              Page composition (map + feed + chrome)
   │  ├─ geo-map/                MapLibre map, clustering, zones
   │  └─ events-feed/            Virtualized feed, cards, filters, query hook
   ├─ services/                  Data-access boundary
   │  ├─ geo-data-source.ts      The GeoDataSource interface (the contract)
   │  ├─ index.ts                Composition point: picks the adapter
   │  └─ mock/                   Mock adapter and synthetic data
   ├─ store/                     Zustand slices
   ├─ types/geopolitics.ts       Domain interfaces
   └─ lib/                       Pure helpers: cn, ids, severity/format
```

### Folders planned but not created yet
`src/features/briefings/` and `src/features/country-profiles/`. The `Briefing` type already exists.

### Dependency rules (convention)

```
app  ─────────►  features  ─────────►  services ──► types
 │                  │                      ▲
 └──► components ◄──┘                      │
            │                              │
            └──────────► store / lib ──────┘
```

- `app/` contains routing only, with no business logic.
- `features/*` own their UI, hooks and feature logic. A feature should not import from a sibling feature's internals. Shared pieces go to `components/`, `lib/` or `store/`. (The dashboard feature composes the others by design.)
- UI code talks to data **only** through `services/`.
- `types/` has no runtime imports and is safe to import from anywhere.

---

## 5. Architecture

### 5.1 High-level component and data flow

```mermaid
flowchart TD
    subgraph Server["Server (Next.js)"]
        Page["app/page.tsx\n(thin server route + metadata)"]
        Layout["app/layout.tsx\n(fonts, html data-theme)"]
    end

    subgraph Client["Browser"]
        Providers["Providers\nQueryClientProvider + ThemeSync"]
        Dash["IntelligenceDashboard"]
        Bar["CommandBar"]
        Ticker["BreakingTicker"]
        Map["GeoMap (next/dynamic, ssr:false)\n-> MapView (MapLibre)"]
        Feed["EventFeed (virtualized)"]
        Store[("Zustand store\nmap · filters · timeline · ui")]
        RQ[("TanStack Query cache")]
    end

    DS["GeoDataSource interface"]
    Mock["mockDataSource"]
    Future["rest / websocket adapter\n(future)"]

    Layout --> Providers --> Dash
    Page --> Dash
    Dash --> Bar & Ticker & Map & Feed
    Bar <--> Store
    Map <--> Store
    Feed <--> Store
    Ticker --> RQ
    Map --> RQ
    Feed --> RQ
    RQ --> DS
    DS --> Mock
    DS -.-> Future
```

### 5.2 Rendering model

- `app/page.tsx` is a **server component** that renders `IntelligenceDashboard`, which prerenders to static HTML (the build output marks `/` as static).
- Components that use hooks, the store, or the browser are marked `"use client"`.
- The map is loaded via `next/dynamic` with `ssr: false` in `geo-map.tsx`, so MapLibre (about 1 MB) is a separate chunk, never rendered on the server, and shows an "INITIALISING MAP…" placeholder while loading.

### 5.3 State ownership

| Kind of state | Owner | Examples |
|---|---|---|
| **Server state** (fetched, cacheable, refreshable) | TanStack Query | events, ticker, regions, conflict zones |
| **Global client state** (UI selections shared across features) | Zustand | selected region, selected event, severity filter, theme |
| **Local state** | React `useState`/`useRef` | map instance, scroll element |

Filters live in Zustand but are part of the Query **query key**, so changing a filter automatically refetches with a fresh cache entry.

### 5.4 Cross-feature interaction

```mermaid
sequenceDiagram
    actor U as User
    participant M as MapView
    participant S as Zustand store
    participant F as EventFeed
    participant Q as TanStack Query
    participant D as GeoDataSource

    U->>M: Click region button (e.g. MENA)
    M->>S: selectRegion(id)
    S-->>F: selectedRegionId changed
    S-->>M: selectedRegionId changed
    F->>Q: query key changes -> refetch
    M->>Q: query key changes -> refetch
    Q->>D: getEvents / getMapEvents (regionIds)
    D-->>Q: filtered data
    M->>M: fitBounds(region)

    U->>F: Click event card
    F->>S: selectEvent(id)
    S-->>M: selectedEventId changed
    M->>M: highlight ring + flyTo(event)
```

---

## 6. Domain model (`src/types/geopolitics.ts`)

Pure types, no runtime imports.

| Type | Purpose |
|---|---|
| `GeoEvent` | An event: title, summary, category, severity, verification status, timestamps, location (`[lng, lat]`, place, country, region), actors, sources, optional zone/briefing links, tags |
| `Region` | A named area: code, countries, centre, bounds, default zoom, aggregate threat level |
| `ConflictZone` | A conflict area: status, severity, involved countries, polygon geometry, centroid, rolling 30-day metrics |
| `Briefing` | Long-form article: author, reading time, related regions/events, typed content blocks, numbered citations |
| `BriefingBlock` | Union: `heading` / `paragraph` (with citation indexes) / `quote` / `keyPoints` |
| `Citation` | Footnote with source, title, URL, date |
| `TickerItem` | One headline in the breaking ticker |
| `EventFilters` | Filter contract shared by UI and adapters (regions, categories, min severity, search, date range) |
| `Page<T>` | Cursor pagination result (`items`, `nextCursor`, `total`) |
| `MapViewport` | Centre, zoom, bearing, pitch |

Conventions:
- **Branded IDs** (`GeoEventId`, `RegionId`, `ConflictZoneId`, `BriefingId`) prevent passing one kind of ID where another is expected. The only place strings are cast to IDs is `src/lib/ids.ts`.
- **Coordinates** are `[longitude, latitude]` (GeoJSON order) via the `LngLat` type.
- **Severity** is the ordered scale `info < low < elevated < high < critical`. Constants `SEVERITY_LEVELS` and `EVENT_CATEGORIES` are exported as `as const` arrays, from which the union types derive.
- All timestamps are ISO-8601 UTC strings.

---

## 7. Data layer (`src/services/`)

### 7.1 The contract

`geo-data-source.ts` defines everything the UI may ask for:

```ts
interface GeoDataSource {
  getEvents(filters, cursor, limit): Promise<Page<GeoEvent>>;   // newest first, cursor-paginated
  getMapEvents(filters, limit): Promise<readonly GeoEvent[]>;   // bounded snapshot for the map
  getRegions(): Promise<readonly Region[]>;
  getConflictZones(): Promise<readonly ConflictZone[]>;
  getTicker(): Promise<readonly TickerItem[]>;
}
```

### 7.2 Composition point

`services/index.ts` exports a single `geoData` instance (currently `mockDataSource`). Components import `geoData` and never reference an adapter directly.

### 7.3 Mock adapter

- `mock-data.ts` builds **5,000 events** from 20 seed templates using a seeded PRNG (`mulberry32`), so output is deterministic and server and client agree. It also defines 6 regions and 4 conflict zones.
- `mock-source.ts` implements filtering (region, category, minimum severity, date range, text search), cursor pagination (the cursor is a numeric offset) and a simulated 120 ms latency.
- **The data is synthetic.** Headlines, actors and figures are illustrative and do not describe real events.

### 7.4 Polling

| Query | Interval |
|---|---|
| Events feed | 20 s |
| Map events | 20 s |
| Ticker | 30 s |
| Regions / zones | cached 5 min, no polling |

Global defaults (`providers.tsx`): `staleTime` 15 s, `gcTime` 5 min, no refetch on window focus, 1 retry.

---

## 8. State management

One Zustand store (`src/store/index.ts`) composed of four slices, typed as `AppStore`:

| Slice | State | Actions |
|---|---|---|
| `map-slice` | `viewport`, `selectedRegionId`, `selectedEventId` | `setViewport`, `selectRegion` (also clears the selected event), `selectEvent` |
| `filters-slice` | `categories`, `minSeverity`, `search` | `toggleCategory`, `setMinSeverity`, `setSearch`, `resetFilters` |
| `timeline-slice` | `timelineCursor` (`null` = live) | `setTimelineCursor` |
| `ui-slice` | `theme` (`"dark"` / `"light"`) | `toggleTheme` |

Components subscribe with **selectors** (`useAppStore(s => s.theme)`), so each re-renders only when its own slice of state changes.

Wiring status:
- **Used by UI today:** `selectedRegionId`, `selectedEventId`, `minSeverity`, `theme`. `categories` and `search` feed the events query but have no UI controls yet.
- **Not yet wired:** `timelineCursor` (no scrubber UI) and `setViewport` (the map reads the initial viewport but does not write back).

---

## 9. Features

### 9.1 Layout chrome (`src/components/layout/`)

- **`command-bar.tsx`**: logo, navigation links (stubs, all `href="#"`), a LIVE indicator and the theme toggle.
- **`breaking-ticker.tsx`**: red BREAKING label plus a CSS-animated marquee of the 12 most recent critical/high events. The list is rendered twice so `translateX(-50%)` loops seamlessly. The duplicate copy is `aria-hidden`. It pauses on hover and stops when the user prefers reduced motion.

### 9.2 Interactive map (`src/features/geo-map/`)

`geo-map.tsx` is the lazy wrapper; `map-view.tsx` is the implementation.

**Map layers** (all added by an idempotent `installLayers` function that re-runs on every `style.load`, so they survive theme/basemap switches):

| Layer id | Purpose |
|---|---|
| `borders-ind-line` | International borders from India-perspective data (see [9.2.2](#922-indian-boundary-handling)) |
| `zones-fill`, `zones-line` | Conflict-zone polygons, coloured by severity, dashed outline |
| `clusters` | Clustered pins, coloured by size (steel < 25, amber < 100, crimson) |
| `cluster-count` | Count label on clusters |
| `event-points` | Individual events, coloured/sized by severity |
| `event-selected` | White ring around the selected event |

**Behaviour**
- Clicking a cluster zooms to expand it; clicking a point selects the event.
- Region buttons (GLOBAL, EEUR, MENA, SSA, INDO-PAC, AMER, CSA) fit the camera to the region's bounds.
- Selecting an event from the feed flies the map to it (zoom at least 5).
- The theme toggle switches between CARTO Dark Matter and Positron basemaps.
- Up to 2,000 events are loaded into the map.

#### 9.2.1 Web worker

MapLibre locates its worker through `import.meta.url`, which Turbopack rewrites, producing the error *"Worker failed to load"*. The fix:
1. `scripts/copy-maplibre-worker.mjs` copies `maplibre-gl-worker.mjs` from `node_modules` into `public/`.
2. `map-view.tsx` calls `setWorkerUrl("/maplibre-gl-worker.mjs")`.

The copy runs automatically on `postinstall`, `predev` and `prebuild`. The copied file is git-ignored.

#### 9.2.2 Indian boundary handling

The CARTO basemap uses OpenStreetMap-derived borders, which differ from India's official boundary (Jammu & Kashmir, Ladakh, Arunachal Pradesh). To address this:
1. `scripts/build-india-borders.mjs` downloads Natural Earth's **India point-of-view** country dataset (public domain), keeps only edges shared by two countries, simplifies them (Ramer–Douglas–Peucker, 0.01° tolerance) and writes `public/data/borders-ind.json` (about 347 KB).
2. At runtime the basemap's own `boundary_country_outline` and `boundary_country_inner` layers are hidden and `borders-ind-line` is drawn instead.

Re-generate with `node scripts/build-india-borders.mjs`. See [Section 16](#16-known-limitations-and-troubleshooting) for what this does **not** cover.

### 9.3 Events feed (`src/features/events-feed/`)

| File | Role |
|---|---|
| `hooks/use-events-feed.ts` | `useInfiniteQuery` (page size 50). Filter state from Zustand goes into the query key. |
| `components/event-feed.tsx` | `useVirtualizer` list, severity filter chips, infinite loading, loading/error/empty states |
| `components/event-card.tsx` | `memo`-ised card: severity badge, UTC timestamp, title, summary, location and coordinates |
| `components/severity-badge.tsx` | Maps `Severity` to a styled `Badge` |

Virtualization details: estimated row height 128 px, `overscan` 6, 8 px gap, rows are measured dynamically (`measureElement`), and keys come from event IDs. The next page is requested when the last rendered row is within 10 items of the end of the loaded list. Only a few dozen DOM nodes exist regardless of the 5,000 mock events.

### 9.4 Dashboard composition (`src/features/dashboard/`)

`intelligence-dashboard.tsx` assembles the screen: full-height flex column (`h-dvh`), then command bar, ticker, and a `main` that is a row on `lg` screens and stacks vertically on small screens. The feed column is 420 px wide on large screens.

### 9.5 Shared UI (`src/components/ui/`)

`button.tsx` (variants: default / outline / ghost; sizes: default / icon) and `badge.tsx` (variants: default / crimson / amber / steel). Both use `cva` for variants and `cn()` (`clsx` + `tailwind-merge`) for class merging. They are hand-written in shadcn style; `components.json` is configured so additional components can be added with the shadcn CLI.

---

## 10. Theming and design system

### 10.1 Mechanism

Colours are **CSS variables** defined in `src/app/globals.css` and exposed to Tailwind in `tailwind.config.ts`. The active theme is set by `data-theme="dark|light"` on `<html>`. `ThemeSync` (in `providers.tsx`) updates that attribute from the Zustand `theme` value. Switching themes therefore needs no component re-render.

### 10.2 Palette

| Token | Dark (default) | Light reader | Use |
|---|---|---|---|
| `--canvas` | `#0B0F19` Deep Obsidian | `#FAF9F6` | Page background |
| `--surface` | `#1E293B` | `#FFFFFF` | Panels and cards |
| `--surface-2` | `#162032` | `#F1EFE9` | Hover/secondary surface |
| `--line` | `#334155` | `#DDD9CF` | 1 px borders |
| `--ink` | `#E2E8F0` | `#1A1A1A` | Text |
| `--ink-muted` | `#94A3B8` | `#5C5A55` | Secondary text |
| `--crimson` | `#EF4444` Crisis Crimson | `#C62828` | Conflict / critical |
| `--amber` | `#F59E0B` Intelligence Amber | `#B45309` | Elevated alerts |
| `--steel` | `#38BDF8` Steel Blue | `#0369A1` | Diplomatic / primary accent |

Light-mode accents are darkened for contrast on the warm canvas. Each accent also has a `-soft` translucent variant used for badge backgrounds. shadcn token names (`background`, `card`, `primary`, `border`, …) are aliased onto the same variables.

### 10.3 Typography

| Role | Font | CSS variable |
|---|---|---|
| Headlines (`h1`–`h3`) | Newsreader (serif) | `--font-serif` |
| Body / UI | Inter | `--font-sans` |
| Coordinates, timestamps, metrics | JetBrains Mono | `--font-mono` |

Fonts load through `next/font/google` with `display: swap`. The `.tabular` utility applies mono plus tabular numerals.

### 10.4 Utility classes (`globals.css`)

`.panel` (surface + border + radius), `.tabular`, `.scroll-thin`. Animations: `animate-ticker` and `animate-pulse-ring` (both disabled under `prefers-reduced-motion`).

### 10.5 Severity styling

`src/lib/severity.ts` is the single source for severity ranking (`SEVERITY_RANK`), labels/badge classes/colours (`SEVERITY_META`) and formatters (`formatUtc`, `formatCoords`). Tailwind class strings are written out in full so they are statically detectable.

**Caveat:** MapLibre paint properties cannot read CSS variables, so `map-view.tsx` keeps its own hex copy of the three accent colours. Update both places when changing the palette.

---

## 11. Performance strategy

| Technique | Where | Effect |
|---|---|---|
| Code-splitting, no SSR for heavy modules | `next/dynamic({ ssr: false })` for the map | Keeps MapLibre out of the initial bundle and the server render |
| List virtualization | `@tanstack/react-virtual` in the feed | DOM size is constant regardless of list length |
| Cursor pagination | `useInfiniteQuery`, page size 50 | Small payloads, incremental loading |
| Client-side clustering in a worker | MapLibre GeoJSON `cluster: true` | Thousands of points without blocking the UI thread |
| Static prerender | `/` is statically generated | HTML can be served from a CDN |
| Memoised rows and selector subscriptions | `memo(EventCard)`, Zustand selectors | Minimal re-renders |
| Package import optimisation | `optimizePackageImports` for `lucide-react`, `echarts` | Smaller bundles via tree-shaking |
| CSS-variable theming | `globals.css` | Theme switch without re-rendering |
| Stable query keys and cache | TanStack Query defaults | De-duplicated and cached requests |

### Scaling to very high concurrency: honest caveats

The static shell scales well because it is CDN-cacheable. However, **real concurrent-user capacity is determined by the backend and delivery layer, which does not exist yet.** Before targeting hundreds of thousands of simultaneous users:
- Replace per-client **polling** (every 20 to 30 s per tab) with server-push (WebSocket or SSE) fed by a fan-out layer, or put the polled endpoints behind a CDN with short TTLs. At that scale, per-client polling would generate very large request volumes.
- Host basemap tiles yourself or use a paid provider. The free CARTO styles are not intended for high-traffic production.
- Add observability (RUM, error tracking) and load-test the real adapter.

---

## 12. Security

Implemented:
- **Security headers** (`next.config.ts`): `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, microphone, geolocation disabled), `Strict-Transport-Security` (2 years, includeSubDomains, preload). `poweredByHeader` is disabled.
- **Local binding:** dev and start scripts bind to `127.0.0.1`, not `0.0.0.0`.
- **Secrets:** `.gitignore` excludes `.env*` (except `.env.example`); no secrets in code.
- **Dependencies:** pinned exact versions; `npm audit --omit=dev` reported 0 vulnerabilities when last run.
- **Rendering:** React escapes all text; there is no `dangerouslySetInnerHTML`.

Not yet implemented (needed before production):
- A **Content-Security-Policy** header. It must allow the CARTO tile/style/font hosts, `blob:` workers and Google Fonts as currently used.
- Authentication and authorization (the `Briefing.classification` field anticipates subscriber content).
- Input validation of any user-provided search text on the real API (the mock only does substring matching).
- Automated SAST and dependency scanning in CI.

---

## 13. Build tooling and scripts

| File | Role |
|---|---|
| `scripts/copy-maplibre-worker.mjs` | Copies the MapLibre worker to `public/`. Runs on `postinstall`, `predev`, `prebuild`. |
| `scripts/build-india-borders.mjs` | Downloads and processes Natural Earth India-perspective borders into `public/data/borders-ind.json`. Run manually; requires internet. |
| `next.config.ts` | Security headers, `reactStrictMode`, `optimizePackageImports` (marked experimental by Next.js) |
| `tailwind.config.ts` | Loaded by Tailwind v4 through `@config "../../tailwind.config.ts"` in `globals.css` |
| `tsconfig.json` | `strict: true`, path alias `@/*` → `./src/*` |
| `package.json` | `"type": "module"` (avoids a Node module-type warning when loading the TS config) |
| `AGENTS.md` | Auto-generated by `next dev`. Safe to commit. |

---

## 14. How to extend

### Add a new feature (e.g. briefings)
1. Create `src/features/briefings/` with `components/`, `hooks/` and any local helpers.
2. Add the data methods to the `GeoDataSource` interface (for example `getBriefings`, `getBriefing(slug)`), implement them in the mock adapter and later in the real one.
3. Build hooks with TanStack Query that call `geoData`.
4. Add a thin route in `src/app/briefings/[slug]/page.tsx` that renders the feature, and set per-page `metadata`.
5. For the light/dark reader toggle, reuse `useAppStore(s => s.theme)`.

### Swap in a real backend
1. Create `src/services/rest/rest-source.ts` (or `ws-source.ts`) implementing `GeoDataSource`.
2. Choose it in `src/services/index.ts`. The reserved `NEXT_PUBLIC_DATA_SOURCE` variable is the natural switch.
3. For live push, have the adapter write into the Query cache with `queryClient.setQueryData` and remove the `refetchInterval` options.
4. No component changes are needed as long as the interface and the types in `geopolitics.ts` are respected.

### Add a chart (country profiles)
Install ECharts, then load the chart component through `next/dynamic` with `ssr: false` exactly as the map is, so it stays out of the initial bundle.

### Add a shadcn/ui component
`components.json` is configured (style `new-york`, alias `@/components/ui`). Run the shadcn CLI's `add` command, then check that its tokens map to the CSS variables in `globals.css`.

### Add a Zustand slice
Create `src/store/<name>-slice.ts` exporting a `StateCreator<AppStore, [], [], YourSlice>`, then spread it into `src/store/index.ts` and add it to the `AppStore` type.

### Change the palette
Edit the variables in `globals.css` (both `[data-theme]` blocks). Also update the hex values at the top of `map-view.tsx`.

---

## 15. Current status and roadmap

### Built
- Project setup, strict TypeScript, Tailwind theme (dark + light reader)
- Domain types
- Mock data adapter behind a `GeoDataSource` interface
- Command bar, breaking ticker
- WebGL map with clustering, conflict zones, region selection, India-perspective borders
- Virtualized, infinite-scrolling event feed with a severity filter
- Zustand slices and TanStack Query integration

### Not built yet
- `features/briefings/` (editorial reader, citations, reader-mode toggle)
- `features/country-profiles/` (bilateral relations, indicators, charts with ECharts/Tremor)
- Timeline scrubber UI (state exists), category and text-search UI (state exists)
- Real REST/WebSocket adapters
- Working navigation (links are placeholders) and extra routes
- Theme persistence (the theme resets to dark on reload)
- Content-Security-Policy, authentication, automated tests, CI, error boundaries, observability

### Suggested next steps
1. Briefings reader and country profiles with lazily loaded charts.
2. Real data adapter with WebSocket push.
3. Tests (unit tests for `lib/` and the mock adapter, component tests for the feed, end-to-end smoke test).
4. Own tile hosting and a CSP.

---

## 16. Known limitations and troubleshooting

### Limitations
- **Mock data only.** Events cluster around about 20 fixed locations with jitter. They are not real incidents.
- **India boundary:** only the border *lines* are corrected. The basemap's **area fills, place labels and disputed-area shading still come from OpenStreetMap-based tiles**, so a label can appear on the wrong side of a corrected line. A complete fix requires self-hosted tiles built from official data.
- **Basemap terms:** CARTO's free styles carry usage terms. Review them or self-host before a high-traffic launch.
- **Theme and map accent colours** are duplicated (CSS variables vs. map paint constants).
- Map-level severity filtering is not applied: the severity chips filter the feed, while the map filters by region only.

### Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `npm.ps1 cannot be loaded because running scripts is disabled` | Use `npm.cmd`, or `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| Console: *Worker failed to load* | The worker copy is missing. Run `node scripts/copy-maplibre-worker.mjs` (or `npm install`), restart the dev server and hard-refresh |
| Map area is black with dots but no geography | Basemap tiles blocked. Check network access to `basemaps.cartocdn.com` and `tiles.basemaps.cartocdn.com` |
| Fonts look wrong | Google Fonts blocked (needs internet on first load) |
| Port 3000 in use | `npm run dev -- --port 3001` |
| Map not showing after code changes | Restart the dev server, then hard-refresh with Ctrl+Shift+R |
| Missing `borders-ind.json` | Run `node scripts/build-india-borders.mjs` (internet required) |

---

*Mock data in this project is synthetic and for demonstration only.*
