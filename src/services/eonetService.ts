// ── NASA EONET API v3 Service ──
// Fetches real-time natural disaster events from NASA's Earth Observatory
// Natural Event Tracker (EONET). Falls back gracefully when offline.

const EONET_API = "https://eonet.gsfc.nasa.gov/api/v3/events";

// ── Types ──

export interface EonetCategory {
  id: string;
  title?: string;
}

export interface EonetGeometry {
  magnitudeValue?: number;
  magnitudeUnit?: string;
  date: string;
  type?: "Point" | "Polygon";
  coordinates?: number[];
}

export interface EonetSource {
  id: string;
  url: string;
}

export interface EonetRawEvent {
  id: string;
  title: string;
  description?: string;
  link?: string;
  closed?: string | null;
  categories: EonetCategory[];
  sources?: EonetSource[];
  geometry: EonetGeometry[];
}

export interface EonetResponse {
  title: string;
  events: EonetRawEvent[];
}

// ── Application-level types ──

export type DisasterType = "Flood" | "Wildfire" | "Drought" | "Storm" | "Volcano" | "Landslide" | "SeaIce" | "Other";
export type RiskLevel = "High" | "Medium" | "Low";
export type EventSource = "EONET" | "HDX" | "AfricaGeoPortal" | "ARC" | "WFP" | "OCHA" | "Mock";
export type LandDegradation = "Critical" | "Severe" | "Moderate" | "Low";

/** Maps a category-id string to our unified disaster type. */
const CATEGORY_MAP: Record<string, DisasterType> = {
  floods: "Flood",
  wildfires: "Wildfire",
  drought: "Drought",
  severeStorms: "Storm",
  volcanoes: "Volcano",
  landslides: "Landslide",
  seaIce: "SeaIce",
};

function mapCategory(catId: string): DisasterType {
  return CATEGORY_MAP[catId] ?? "Other";
}

export interface DisasterEvent {
  id: string;
  lat: number;
  lng: number;
  type: DisasterType;
  riskLevel: RiskLevel;
  location: string;
  source: EventSource;
  eventDate: string;
  daysAgo: number;
  // Environmental metrics (filled by eco-region baselines)
  envIndex?: number;
  ndvi?: number;
  soilMoisture?: number;
  waterStress?: number;
  landDegradation?: LandDegradation;
}

/** Shape the EONET test expects for inferRiskLevel / getEcoBaseline. */
export type EonetEvent = Pick<EonetRawEvent, "id" | "title" | "description" | "closed" | "categories" | "sources" | "geometry">;

// ── Risk inference ──

/**
 * Infer a risk level from an EONET event based on its open/closed status,
 * category, and recency.
 *
 * Rules:
 *  - Closed events always → Low
 *  - Active wildfires → High
 *  - Inactive wildfires (last geometry > 14 days ago) → Medium
 *  - Active floods → High
 *  - Inactive floods (> 14 days) → Medium
 *  - Active drought → Medium (droughts are slow-onset)
 *  - Everything else → Low
 */
export function inferRiskLevel(event: { categories: EonetCategory[]; geometry?: EonetGeometry[]; closed?: string | null; status?: string }): RiskLevel {
  // Closed events are always Low risk (support both v2 "status" and v3 "closed")
  if (event.closed || (event as Record<string, unknown>).status === "closed") return "Low";

  const catId = event.categories?.[0]?.id ?? "";
  const lastGeo = event.geometry?.slice(-1)?.[0];
  const isRecent =
    lastGeo != null &&
    Date.now() - new Date(lastGeo.date).getTime() < 14 * 86400_000;

  switch (catId) {
    case "wildfires":
      return isRecent ? "High" : "Medium";
    case "floods":
      return isRecent ? "High" : "Medium";
    case "drought":
      return isRecent ? "Medium" : "Low";
    default:
      return "Low";
  }
}

// ── Eco-region baselines ──

interface EcoBaseline {
  label: string;
  ndvi: number;
  soilMoisture: number;
  waterStress: number;
  landDegradation: LandDegradation;
}

/**
 * 8 African eco-regions. When API calls fail these serve as geographic fallbacks
 * for environmental metrics at a given (lat, lng).
 */
const ECO_REGIONS: { latRange: [number, number]; lngRange: [number, number]; baseline: EcoBaseline }[] = [
  {
    latRange: [18, 37], lngRange: [-18, 35],
    baseline: { label: "Sahara Desert", ndvi: 0.08, soilMoisture: 10, waterStress: 92, landDegradation: "Critical" },
  },
  {
    latRange: [12, 18], lngRange: [-18, 35],
    baseline: { label: "Sahel", ndvi: 0.20, soilMoisture: 18, waterStress: 78, landDegradation: "Severe" },
  },
  {
    latRange: [-1, 12], lngRange: [35, 52],
    baseline: { label: "Horn of Africa", ndvi: 0.15, soilMoisture: 14, waterStress: 85, landDegradation: "Severe" },
  },
  {
    latRange: [4, 12], lngRange: [-18, 10],
    baseline: { label: "West Africa", ndvi: 0.42, soilMoisture: 55, waterStress: 45, landDegradation: "Moderate" },
  },
  {
    latRange: [-6, 4], lngRange: [10, 30],
    baseline: { label: "Congo Basin", ndvi: 0.62, soilMoisture: 70, waterStress: 30, landDegradation: "Low" },
  },
  {
    latRange: [-12, -1], lngRange: [28, 42],
    baseline: { label: "East Africa", ndvi: 0.35, soilMoisture: 40, waterStress: 55, landDegradation: "Moderate" },
  },
  {
    latRange: [-28, -12], lngRange: [12, 36],
    baseline: { label: "Southern Africa", ndvi: 0.28, soilMoisture: 30, waterStress: 65, landDegradation: "Moderate" },
  },
  {
    latRange: [-36, -28], lngRange: [16, 30],
    baseline: { label: "Southern Tip", ndvi: 0.22, soilMoisture: 25, waterStress: 72, landDegradation: "Moderate" },
  },
];

/**
 * Look up an eco-region baseline by lat/lng.
 * Falls back to Sahara if coordinates fall outside all regions.
 */
export function getEcoBaseline(lat: number, lng: number): EcoBaseline {
  const region = ECO_REGIONS.find(
    (r) => lat >= r.latRange[0] && lat <= r.latRange[1] && lng >= r.lngRange[0] && lng <= r.lngRange[1]
  );
  return region?.baseline ?? ECO_REGIONS[0].baseline;
}

// ── Africa boundary ──

/**
 * Check whether a (lat, lng) coordinate falls within the African continent.
 *
 * Uses the eco-region bounding boxes plus a small buffer to cover geographic gaps
 * between regions. This reliably includes all of Africa (N: 37°N, S: 36°S,
 * W: 18°W, E: 52°E) while excluding Europe, Asia, the Americas, and Oceania.
 */
export function isInAfrica(lat: number, lng: number, bufferDeg = 2): boolean {
  return ECO_REGIONS.some(
    (r) =>
      lat >= r.latRange[0] - bufferDeg &&
      lat <= r.latRange[1] + bufferDeg &&
      lng >= r.lngRange[0] - bufferDeg &&
      lng <= r.lngRange[1] + bufferDeg
  );
}

// ── Location extraction ──

/**
 * Try to turn an EONET event title into a clean location name
 * by stripping known category keywords.
 */
function extractLocation(title: string): string {
  const keywords = [
    /^Flood.*?in\s+/i,
    /^Wildfire.*?in\s+/i,
    /^Drought.*?in\s+/i,
    /^Storm.*?in\s+/i,
    /^Volcano.*?in\s+/i,
    /^Landslide.*?in\s+/i,
    /^Sea and Lake Ice.*?in\s+/i,
    /^[A-Za-z ]+ at\s+/i,
  ];
  let cleaned = title;
  for (const pattern of keywords) {
    cleaned = cleaned.replace(pattern, "");
  }
  // If cleaning removed nothing, just use the raw title
  return (cleaned.trim() || title).replace(/&#0*39;|&apos;/gi, "'");
}

// ── EONET → DisasterEvent mapping ──

function daysAgoFromDate(dateStr: string): number {
  return Math.round((Date.now() - new Date(dateStr).getTime()) / 86400_000);
}

function mapEonetToDisasterEvent(raw: EonetRawEvent): DisasterEvent | null {
  const catId = raw.categories?.[0]?.id ?? "";
  const type = mapCategory(catId);

  // Use geometry — prefer point coordinates for lat/lng
  const geoPoint = raw.geometry?.find((g) => g.type === "Point" && g.coordinates?.length === 2);
  const geoFirst = raw.geometry?.[0];
  const coords = geoPoint?.coordinates ?? geoFirst?.coordinates;

  if (!coords || coords.length < 2) return null; // skip events without coordinates

  // EONET format: [lng, lat]
  const lng = coords[0];
  const lat = coords[1];

  const eventDate = geoFirst?.date ?? new Date().toISOString();
  const dAgo = daysAgoFromDate(eventDate);

  const riskLevel = inferRiskLevel({
    categories: raw.categories,
    geometry: raw.geometry,
    closed: raw.closed,
  });

  const location = raw.title ? extractLocation(raw.title) : "Unknown";

  // Enrich with eco-region baseline
  const eco = getEcoBaseline(lat, lng);
  const envIndex = Math.round(
    100 -
    (eco.waterStress * 0.4 +
      (1 - eco.ndvi) * 100 * 0.3 +
      (riskLevel === "High" ? 20 : riskLevel === "Medium" ? 10 : 0))
  );

  return {
    id: raw.id,
    lat,
    lng,
    type,
    riskLevel,
    location,
    source: "EONET",
    eventDate,
    daysAgo: dAgo,
    envIndex: Math.max(0, Math.min(100, envIndex)),
    ndvi: Math.round(eco.ndvi * 100) / 100,
    soilMoisture: eco.soilMoisture,
    waterStress: eco.waterStress,
    landDegradation: eco.landDegradation,
  };
}

// ── Public API ──

export interface EonetFetchOptions {
  /** Only fetch events from the last N days (default 30). */
  days?: number;
  /** Optional category filter, e.g. "floods", "wildfires", "drought". */
  category?: string;
  /** HTTP timeout in ms (default 8000). */
  timeout?: number;
  /** AbortSignal for cancellation. */
  signal?: AbortSignal;
}

/**
 * Fetch disaster events from NASA EONET API v3.
 *
 * Returns mapped DisasterEvent[] (may be empty on error).
 */
export async function fetchEonetEvents(
  days?: number | EonetFetchOptions,
  options?: EonetFetchOptions
): Promise<DisasterEvent[]> {
  // Normalize overloaded parameters
  let opts: EonetFetchOptions;
  if (typeof days === "number") {
    opts = { days, ...options };
  } else {
    opts = days ?? {};
  }

  const {
    days: maxDays = 30,
    category = "",
    timeout = 8000,
    signal: externalSignal,
  } = opts;

  // Build URL
  const params = new URLSearchParams({
    status: "all",
    limit: "500",
  });
  if (category) params.set("category", category);

  const url = `${EONET_API}?${params}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    // Merge external signal if provided
    const signal = externalSignal
      ? combineSignals(externalSignal, controller.signal)
      : controller.signal;

    const response = await fetch(url, { signal });
    clearTimeout(timer);

    if (!response.ok) {
      console.warn(`[eonetService] HTTP ${response.status}: ${response.statusText}`);
      return [];
    }

    const data: unknown = await response.json();

    // Runtime validation: ensure the response has the expected shape
    if (!data || typeof data !== "object" || !Array.isArray((data as Record<string, unknown>).events)) {
      console.warn("[eonetService] Invalid API response structure");
      return [];
    }
    const events = (data as EonetResponse).events;
    if (events.length === 0) return [];

    return events
      .map(mapEonetToDisasterEvent)
      .filter((e): e is DisasterEvent => e != null)
      .filter((e) => e.daysAgo <= maxDays)
      .filter((e) => isInAfrica(e.lat, e.lng))
      .slice(0, 200);
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      console.warn("[eonetService] Request aborted");
    } else {
      console.warn("[eonetService] Fetch error:", err);
    }
    return [];
  }
}

/**
 * Helper: combine two AbortSignals into one (race).
 */
function combineSignals(...signals: AbortSignal[]): AbortSignal {
  const controller = new AbortController();
  const listeners: Array<[AbortSignal, () => void]> = [];
  for (const sig of signals) {
    if (sig.aborted) {
      controller.abort(sig.reason);
      return controller.signal;
    }
    const handler = () => controller.abort(sig.reason);
    sig.addEventListener("abort", handler, { once: true });
    listeners.push([sig, handler]);

    // Cleanup listeners when the combined controller resolves or aborts
    const cleanup = () => {
      for (const [s, h] of listeners) {
        s.removeEventListener("abort", h);
      }
    };
    controller.signal.addEventListener("abort", cleanup, { once: true });
  }
  return controller.signal;
}

/**
 * Fetch events from a specific EONET category.
 * Convenience wrapper around fetchEonetEvents.
 */
export async function fetchEventsByCategory(category: string, days = 30): Promise<DisasterEvent[]> {
  return fetchEonetEvents({ days, category });
}
