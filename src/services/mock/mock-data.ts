import { asEventId, asRegionId, asZoneId } from "@/lib/ids";
import type {
  ConflictZone,
  EventCategory,
  GeoEvent,
  Region,
  RegionId,
  Severity,
  TickerItem,
  VerificationStatus,
} from "@/types/geopolitics";

/**
 * SYNTHETIC DATA. Headlines, actors and figures are illustrative only and
 * do not describe real events. Generation is deterministic (seeded PRNG)
 * so server and client renders match.
 */

const ANCHOR = Date.UTC(2026, 11, 11, 10, 0, 0);

export const MOCK_REGIONS: readonly Region[] = [
  { id: asRegionId("eeur"), name: "Eastern Europe", code: "EEUR", countries: ["UA", "PL", "RO", "MD"], center: [31, 49], bounds: [14, 43, 41, 56], defaultZoom: 4.5, threatLevel: "critical" },
  { id: asRegionId("mena"), name: "Middle East & North Africa", code: "MENA", countries: ["IL", "LB", "SY", "IR", "YE", "EG"], center: [40, 29], bounds: [-10, 12, 60, 38], defaultZoom: 3.8, threatLevel: "high" },
  { id: asRegionId("ssa"), name: "Sub-Saharan Africa", code: "SSA", countries: ["SD", "ET", "CD", "SO", "NE"], center: [25, 3], bounds: [-18, -35, 52, 18], defaultZoom: 3, threatLevel: "high" },
  { id: asRegionId("indo-pac"), name: "Indo-Pacific", code: "INDO-PAC", countries: ["CN", "TW", "PH", "IN", "JP", "KR"], center: [120, 20], bounds: [60, -10, 150, 50], defaultZoom: 3, threatLevel: "elevated" },
  { id: asRegionId("camer"), name: "Americas", code: "AMER", countries: ["US", "VE", "MX", "BR"], center: [-80, 15], bounds: [-120, -35, -35, 50], defaultZoom: 2.8, threatLevel: "low" },
  { id: asRegionId("casia"), name: "Central & South Asia", code: "CSA", countries: ["AF", "PK", "KZ", "MM"], center: [68, 36], bounds: [50, 20, 100, 50], defaultZoom: 3.8, threatLevel: "elevated" },
];

export const MOCK_CONFLICT_ZONES: readonly ConflictZone[] = [
  {
    id: asZoneId("cz-donbas"), name: "Eastern Front Line", status: "active", severity: "critical",
    regionId: asRegionId("eeur"), involvedCountries: ["UA", "RU"], startedAt: "2022-02-24T00:00:00Z", lastUpdatedAt: "2026-12-11T09:30:00Z",
    geometry: { type: "Polygon", coordinates: [[[34, 46], [39, 46.5], [40, 49.5], [36, 50.5], [34, 48.5], [34, 46]]] },
    centroid: [37, 48.5], metrics: { eventCount30d: 1840, displacedPersons: 3_700_000 },
  },
  {
    id: asZoneId("cz-levant"), name: "Levant Corridor", status: "escalating", severity: "high",
    regionId: asRegionId("mena"), involvedCountries: ["IL", "LB", "SY"], startedAt: "2023-10-07T00:00:00Z", lastUpdatedAt: "2026-12-11T08:15:00Z",
    geometry: { type: "Polygon", coordinates: [[[34.5, 31], [36.5, 31.5], [36.8, 34.5], [35.5, 34.8], [34.5, 31]]] },
    centroid: [35.6, 33], metrics: { eventCount30d: 920, displacedPersons: 1_200_000 },
  },
  {
    id: asZoneId("cz-sudan"), name: "Sudan Civil War", status: "active", severity: "critical",
    regionId: asRegionId("ssa"), involvedCountries: ["SD"], startedAt: "2023-04-15T00:00:00Z", lastUpdatedAt: "2026-12-11T07:50:00Z",
    geometry: { type: "Polygon", coordinates: [[[22, 10], [34, 10], [35, 18], [25, 19], [22, 10]]] },
    centroid: [29, 14.5], metrics: { eventCount30d: 610, displacedPersons: 9_000_000 },
  },
  {
    id: asZoneId("cz-redsea"), name: "Red Sea Shipping Lanes", status: "frozen", severity: "elevated",
    regionId: asRegionId("mena"), involvedCountries: ["YE", "ER", "EG"], startedAt: "2023-11-19T00:00:00Z", lastUpdatedAt: "2026-12-10T21:00:00Z",
    geometry: { type: "Polygon", coordinates: [[[38, 13], [43.5, 12.5], [43, 20], [37.5, 20], [38, 13]]] },
    centroid: [41, 16], metrics: { eventCount30d: 140 },
  },
];

/* ---------------- deterministic PRNG ---------------- */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Seed {
  title: string;
  summary: string;
  category: EventCategory;
  severity: Severity;
  region: string;
  place: string;
  country: string;
  coords: readonly [number, number];
  actors: readonly string[];
  zone?: string;
}

const SEEDS: readonly Seed[] = [
  { title: "Missile barrage reported against energy infrastructure", summary: "Multiple projectiles targeted substations; regional grid operator reports rolling outages.", category: "armed-conflict", severity: "critical", region: "eeur", place: "Kharkiv Oblast", country: "UA", coords: [36.25, 49.99], actors: ["Armed Forces", "Grid Operator"], zone: "cz-donbas" },
  { title: "Ceasefire talks resume under third-party mediation", summary: "Delegations met for a second day; no joint statement issued.", category: "diplomacy", severity: "elevated", region: "mena", place: "Doha", country: "QA", coords: [51.53, 25.29], actors: ["Mediators", "Delegations"] },
  { title: "Fresh sanctions package targets shipping intermediaries", summary: "New listings cover vessel managers and trading firms linked to restricted exports.", category: "sanctions", severity: "high", region: "eeur", place: "Brussels", country: "BE", coords: [4.35, 50.85], actors: ["EU Council"] },
  { title: "Drone strike near border crossing disrupts aid convoy", summary: "Humanitarian agencies pause movements pending security assessment.", category: "humanitarian", severity: "high", region: "mena", place: "Southern Lebanon", country: "LB", coords: [35.4, 33.2], actors: ["UN Agencies"], zone: "cz-levant" },
  { title: "Paramilitary forces advance on provincial capital", summary: "Residents report heavy shelling; communications partially down.", category: "armed-conflict", severity: "critical", region: "ssa", place: "El Fasher", country: "SD", coords: [25.35, 13.63], actors: ["Paramilitary", "National Army"], zone: "cz-sudan" },
  { title: "Merchant vessel diverts after unidentified projectile sighting", summary: "Carrier reroutes via Cape; insurers raise war-risk premiums.", category: "maritime", severity: "elevated", region: "mena", place: "Bab-el-Mandeb", country: "YE", coords: [43.3, 12.6], actors: ["Shipping Carrier", "Naval Task Force"], zone: "cz-redsea" },
  { title: "Naval patrol stand-off in contested waters", summary: "Coast guard vessels shadowed resupply mission; no collision reported.", category: "maritime", severity: "elevated", region: "indo-pac", place: "Second Thomas Shoal", country: "PH", coords: [115.85, 9.72], actors: ["Coast Guard"] },
  { title: "Ransomware group claims breach of national utility", summary: "Operator confirms incident response engaged; services unaffected so far.", category: "cyber", severity: "elevated", region: "camer", place: "Mexico City", country: "MX", coords: [-99.13, 19.43], actors: ["Utility Operator", "CERT"] },
  { title: "Gas transit agreement extended for 12 months", summary: "Energy ministers confirm volumes; spot prices ease 3%.", category: "energy", severity: "low", region: "eeur", place: "Bratislava", country: "SK", coords: [17.11, 48.15], actors: ["Energy Ministries"] },
  { title: "Opposition leader detained ahead of runoff vote", summary: "Observers urge release; election commission reaffirms schedule.", category: "election", severity: "high", region: "ssa", place: "Kampala", country: "UG", coords: [32.58, 0.35], actors: ["Opposition", "Election Commission"] },
  { title: "Central bank intervenes as currency hits record low", summary: "Reserve drawdown accelerates; capital controls under discussion.", category: "economy", severity: "elevated", region: "ssa", place: "Addis Ababa", country: "ET", coords: [38.75, 9.02], actors: ["Central Bank", "IMF"] },
  { title: "Bilateral summit yields tariff-reduction framework", summary: "Leaders agree to phased reductions on semiconductors and agricultural goods.", category: "diplomacy", severity: "low", region: "indo-pac", place: "Tokyo", country: "JP", coords: [139.69, 35.69], actors: ["Heads of Government"] },
  { title: "Border skirmish prompts emergency security council session", summary: "Both sides report casualties; hotline contact established.", category: "armed-conflict", severity: "high", region: "casia", place: "Kunar Province", country: "AF", coords: [71.1, 34.8], actors: ["Border Forces"] },
  { title: "Suicide attack on market kills dozens", summary: "No claim of responsibility; security cordon in place.", category: "terrorism", severity: "critical", region: "casia", place: "Quetta", country: "PK", coords: [67.0, 30.18], actors: ["Provincial Police"] },
  { title: "Flood-hit region faces cholera outbreak", summary: "Health authorities request emergency funding for water treatment.", category: "humanitarian", severity: "elevated", region: "ssa", place: "Goma", country: "CD", coords: [29.22, -1.68], actors: ["WHO", "Ministry of Health"] },
  { title: "Naval exercises announced near disputed strait", summary: "Notice to mariners issued for live-fire drills over 5 days.", category: "armed-conflict", severity: "elevated", region: "indo-pac", place: "Taiwan Strait", country: "TW", coords: [119.5, 24.5], actors: ["Navies"] },
  { title: "Special envoy visits capital to broker prisoner exchange", summary: "Talks focus on verification mechanisms and timeline.", category: "diplomacy", severity: "low", region: "eeur", place: "Istanbul", country: "TR", coords: [28.98, 41.01], actors: ["Special Envoy"] },
  { title: "Port workers strike halts container throughput", summary: "Backlog of 40,000 TEU; unions reject latest offer.", category: "economy", severity: "low", region: "camer", place: "Santos", country: "BR", coords: [-46.33, -23.96], actors: ["Port Union"] },
  { title: "Airstrike hits logistics hub near front line", summary: "Satellite imagery shows fires at fuel depots; damage assessment ongoing.", category: "armed-conflict", severity: "high", region: "eeur", place: "Zaporizhzhia", country: "UA", coords: [35.14, 47.84], actors: ["Air Forces"], zone: "cz-donbas" },
  { title: "Coup attempt foiled, authorities say", summary: "Officials report arrests; independent confirmation pending.", category: "armed-conflict", severity: "high", region: "ssa", place: "Niamey", country: "NE", coords: [2.11, 13.51], actors: ["Presidential Guard"] },
  { title: "Nuclear inspectors regain partial access to enrichment site", summary: "Agency to publish verification report at next Board of Governors.", category: "diplomacy", severity: "elevated", region: "mena", place: "Vienna", country: "AT", coords: [16.37, 48.21], actors: ["IAEA", "Foreign Ministries"] },
];

const VERIFICATION: readonly VerificationStatus[] = ["unverified", "corroborated", "confirmed"];
const SOURCES = ["Reuters", "AP", "AFP", "BBC Monitoring", "OSINT Collective", "Local Press"] as const;

function buildEvents(count: number): GeoEvent[] {
  const rand = mulberry32(20261211);
  const out: GeoEvent[] = [];
  let t = ANCHOR;
  for (let i = 0; i < count; i++) {
    const s = SEEDS[Math.floor(rand() * SEEDS.length)];
    t -= Math.floor(60_000 + rand() * 12 * 60_000); // 1–13 min apart
    const jitter = (): number => (rand() - 0.5) * 1.2;
    const iso = new Date(t).toISOString();
    out.push({
      id: asEventId(`evt-${String(i + 1).padStart(5, "0")}`),
      title: s.title,
      summary: s.summary,
      category: s.category,
      severity: s.severity,
      verification: VERIFICATION[Math.floor(rand() * VERIFICATION.length)],
      occurredAt: iso,
      ingestedAt: iso,
      location: {
        coordinates: [s.coords[0] + jitter(), s.coords[1] + jitter()],
        placeName: s.place,
        country: s.country,
        regionId: asRegionId(s.region),
      },
      actors: s.actors,
      sources: [
        { name: SOURCES[Math.floor(rand() * SOURCES.length)], reliability: Math.round((0.5 + rand() * 0.5) * 100) / 100 },
      ],
      conflictZoneId: s.zone ? asZoneId(s.zone) : undefined,
      tags: [s.category, s.country.toLowerCase()],
    });
  }
  return out;
}

/** 5,000 events: enough to prove the virtualised feed keeps DOM nodes flat. */
export const MOCK_EVENTS: readonly GeoEvent[] = buildEvents(5000);

export const MOCK_TICKER: readonly TickerItem[] = MOCK_EVENTS.filter(
  (e) => e.severity === "critical" || e.severity === "high",
)
  .slice(0, 12)
  .map((e) => ({
    id: `tk-${e.id}`,
    headline: e.title,
    severity: e.severity,
    region: e.location.placeName,
    publishedAt: e.occurredAt,
    eventId: e.id,
  }));

export type { RegionId };
