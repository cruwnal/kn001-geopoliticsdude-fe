// Copies MapLibre's worker into /public so it is served from a stable same-origin URL.
// (Turbopack rewrites import.meta.url, which breaks MapLibre's default worker lookup.)
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("public", { recursive: true });
copyFileSync("node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", "public/maplibre-gl-worker.mjs");
