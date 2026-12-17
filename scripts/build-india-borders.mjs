// Builds public/data/borders-ind.json: international borders from the Natural Earth
// "India point of view" dataset (public domain), so the map shows India's official boundary.
// Only edges shared by two countries are kept (coastlines come from the basemap).
// Usage: node scripts/build-india-borders.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const SRC =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries_ind.geojson";

const res = await fetch(SRC);
if (!res.ok) throw new Error(`Download failed: ${res.status}`);
const fc = await res.json();

const r3 = (n) => Math.round(n * 1000) / 1000;
const pt = (c) => `${r3(c[0])},${r3(c[1])}`;
const edge = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

/** Collect every ring of every feature. */
const rings = [];
fc.features.forEach((f, idx) => {
  const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const poly of polys) for (const ring of poly) rings.push({ idx, pts: ring.map(pt), raw: ring });
});

/** Edge -> list of owners. Shared border = edge owned by two different features. */
const owners = new Map();
for (const { idx, pts } of rings) {
  for (let i = 0; i < pts.length - 1; i++) {
    if (pts[i] === pts[i + 1]) continue;
    const k = edge(pts[i], pts[i + 1]);
    const set = owners.get(k) ?? new Set();
    set.add(idx);
    owners.set(k, set);
  }
}

const emitted = new Set();
const lines = [];
for (const { idx, pts, raw } of rings) {
  let run = [];
  const flush = () => {
    if (run.length > 1) lines.push(run);
    run = [];
  };
  for (let i = 0; i < pts.length - 1; i++) {
    const k = edge(pts[i], pts[i + 1]);
    const shared = pts[i] !== pts[i + 1] && owners.get(k).size > 1;
    // Emit each shared edge once (from the first ring that reaches it).
    if (shared && !emitted.has(k)) {
      emitted.add(k);
      if (run.length === 0) run.push([r3(raw[i][0]), r3(raw[i][1])]);
      run.push([r3(raw[i + 1][0]), r3(raw[i + 1][1])]);
    } else {
      flush();
    }
  }
  flush();
}

/** Ramer–Douglas–Peucker simplification (tolerance in degrees). */
function simplify(points, tol) {
  if (points.length < 3) return points;
  const [ax, ay] = points[0];
  const [bx, by] = points[points.length - 1];
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let maxD = 0;
  let idx = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i];
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
    const d = Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
    if (d > maxD) {
      maxD = d;
      idx = i;
    }
  }
  if (maxD <= tol) return [points[0], points[points.length - 1]];
  return [...simplify(points.slice(0, idx + 1), tol).slice(0, -1), ...simplify(points.slice(idx), tol)];
}

const simplified = lines.map((l) => simplify(l, 0.01)).filter((l) => l.length > 1);

const out = {
  type: "FeatureCollection",
  features: [{ type: "Feature", properties: {}, geometry: { type: "MultiLineString", coordinates: simplified } }],
};

mkdirSync("public/data", { recursive: true });
writeFileSync("public/data/borders-ind.json", JSON.stringify(out));
console.log(`borders-ind.json: ${simplified.length} lines`);
