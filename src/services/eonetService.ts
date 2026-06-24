import { fetchSoilMoisture } from "./weatherService";
import { httpClient } from "@/utils/httpClient";
import { apiCache } from "@/utils/cache";

const EONET_API = "https://eonet.gsfc.nasa.gov/api/v3/events";

// Concurrency limiter: run async tasks with at most N in flight
async function runConcurrent<T>(
  tasks: (() => Promise<T>)[],
  concurrency: number
): Promise<T[]> {
  const results: T[] = [];
  let index = 0;

  async function worker() {
    while (index < tasks.length) {
      const i = index++;
      results[i] = await tasks[i]();
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, tasks.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

const CATEGORY_MAP: Record<string, string> = {
  floods: "Flood",
  "severe storms": "Flood",
  wildfires: "Wildfire",
  drought: "Drought",
  volcanoes: "Wildfire",
  landslides: "Flood",
  earthquakes: "Flood",
  "sea and lake ice": "Flood",
  "temperature extremes": "Drought",
  snow: "Flood",
  "water color": "Flood",
};

interface EonetGeometry {
  date?: string;
  coordinates?: number[];
  type?: string;
}

export interface EonetEvent {
  id?: string;
  title?: string;
  description?: string;
  status?: string;
  categories?: { id: string; title?: string }[];
  geometry?: EonetGeometry[];
  created?: string;
}

export interface DisasterEvent {
  id: string;
  lat: number;
  lng: number;
  type: "Flood" | "Wildfire" | "Drought";
  riskLevel: "High" | "Medium" | "Low";
  location: string;
  source: string;
  eventDate: string;
  daysAgo: number;
  status?: string;
  description?: string;
  categories?: string;
  envIndex?: number;
  ndvi?: number;
  soilMoisture?: number;
  waterStress?: number;
  landDegradation?: string;
}

export function inferRiskLevel(event: EonetEvent): "High" | "Medium" | "Low" {
  const catIds = event.categories?.map((c) => c.id) || [];
  const hasActive = event.geometry?.some(
    (g) => !g.date || new Date(g.date) > new Date(Date.now() - 86400000 * 7)
  );
  if (event.status === "closed") return "Low";
  if (catIds.includes("wildfires") || catIds.includes("floods"))
    return hasActive ? "High" : "Medium";
  if (catIds.includes("drought")) return hasActive ? "Medium" : "Low";
  return hasActive ? "Medium" : "Low";
}

// ── Africa eco-region environmental baselines ──
// These provide realistic data-driven values based on geographic location
// rather than pure random numbers, even when API calls fail.

// type EcoBaseline = {
//   ndvi: number;
//   soilMoisture: number;
//   waterStress: number;
//   label: string;
// };

export function getEcoBaseline(lat: number, lng: number): { ndvi: number; soilMoisture: number; waterStress: number; label: string } {
  // Sahara / North African Desert
  if (lat > 20) {
    return { ndvi: 0.08, soilMoisture: 10, waterStress: 92, label: "Sahara Desert" };
  }
  // Sahel region (semi-arid transition zone)
  if (lat > 12) {
    return { ndvi: 0.20, soilMoisture: 18, waterStress: 78, label: "Sahel" };
  }
  // Horn of Africa
  if (lat > 5 && lng > 35) {
    return { ndvi: 0.15, soilMoisture: 14, waterStress: 85, label: "Horn of Africa" };
  }
  // West Africa
  if (lat > 5 && lng < 10) {
    return { ndvi: 0.42, soilMoisture: 55, waterStress: 45, label: "West Africa" };
  }
  // Congo Basin / Central Africa (tropical rainforest)
  if (lat > -5 && lng > 10 && lng < 30) {
    return { ndvi: 0.62, soilMoisture: 70, waterStress: 30, label: "Congo Basin" };
  }
  // East African savanna
  if (lat > -10 && lng > 30) {
    return { ndvi: 0.35, soilMoisture: 40, waterStress: 55, label: "East Africa" };
  }
  // Southern Africa
  if (lat > -25) {
    return { ndvi: 0.28, soilMoisture: 30, waterStress: 65, label: "Southern Africa" };
  }
  // Madagascar / far south
  return { ndvi: 0.22, soilMoisture: 25, waterStress: 72, label: "Southern Tip" };
}

async function genEnvMetrics(
  type: string,
  risk: string,
  lat: number,
  lng: number,
  skipApi = false
): Promise<{
  envIndex: number;
  ndvi: number;
  soilMoisture: number;
  waterStress: number;
  landDegradation: string;
}> {
  let ndvi: number;
  let soilMoisture: number;
  let waterStress: number;

  const baseline = getEcoBaseline(lat, lng);

  if (!skipApi) {
    try {
      const moisture = await fetchSoilMoisture(lat, lng);
      soilMoisture = moisture !== null
        ? Math.round(moisture.soilMoisture0_10)
        : baseline.soilMoisture;
    } catch {
      soilMoisture = baseline.soilMoisture;
    }
  } else {
    soilMoisture = baseline.soilMoisture;
  }
  ndvi = baseline.ndvi;
  waterStress = baseline.waterStress;

  // Adjust based on disaster type
  if (type === "Drought") {
    ndvi = Math.max(0.05, ndvi - 0.12);
    soilMoisture = Math.max(5, soilMoisture - 15);
    waterStress = Math.min(98, waterStress + 15);
  } else if (type === "Wildfire") {
    ndvi = Math.max(0.05, ndvi - 0.08);
    soilMoisture = Math.max(5, soilMoisture - 10);
    waterStress = Math.min(95, waterStress + 8);
  } else if (type === "Flood") {
    soilMoisture = Math.min(95, soilMoisture + 20);
    waterStress = Math.max(20, waterStress - 10);
  }

  // Adjust based on risk level
  if (risk === "High") {
    ndvi = Math.max(0.05, ndvi - 0.05);
    soilMoisture = Math.max(5, soilMoisture - 8);
    waterStress = Math.min(98, waterStress + 8);
  } else if (risk === "Low") {
    ndvi = Math.min(0.75, ndvi + 0.03);
    waterStress = Math.max(10, waterStress - 5);
  }

  // Round values
  ndvi = Math.round(ndvi * 100) / 100;
  soilMoisture = Math.round(soilMoisture);
  waterStress = Math.round(waterStress);

  // Compute composite environmental index (0-100)
  const ndviScore = ndvi / 0.75 * 30;          // NDVI contributes up to 30
  const moistureScore = (soilMoisture / 80) * 25; // moisture contributes up to 25
  const waterScore = (1 - waterStress / 100) * 25; // low water stress = good
  const riskPenalty = risk === "High" ? 10 : risk === "Medium" ? 5 : 0;
  const envIndex = Math.max(5, Math.min(95, Math.round(ndviScore + moistureScore + waterScore - riskPenalty)));

  // Land degradation from envIndex
  const degLevels = ["Low", "Moderate", "Severe", "Critical"];
  const degIdx = envIndex < 25 ? 3 : envIndex < 40 ? 2 : envIndex < 60 ? 1 : 0;
  const landDegradation = degLevels[degIdx];

  return { envIndex, ndvi, soilMoisture, waterStress, landDegradation };
}

function getCategoryName(categories?: { id: string; title?: string }[]) {
  const match = categories?.find((c) => CATEGORY_MAP[c.id] !== undefined);
  return match
    ? match.title || match.id
    : categories?.[0]?.title || "Natural Event";
}

export async function fetchEonetEvents(
  daysBack = 60
): Promise<DisasterEvent[]> {
  const cacheKey = `eonet-events-${daysBack}`;
  const cached = apiCache.get<DisasterEvent[]>(cacheKey);
  if (cached) return cached;

  // Prefer open (ongoing) events within the time window; fall back to
  // all-status within the window if there aren't enough open ones.
  const attempts = [
    `?status=open&days=${daysBack}&limit=500`,
    `?status=all&days=${daysBack}&limit=500`,
  ];

  for (const query of attempts) {
    const url = `${EONET_API}${query}`;
    try {
      const data = await httpClient<{ events?: EonetEvent[] }>(url);
      if (!data.events || !Array.isArray(data.events)) continue;

      const mapped: DisasterEvent[] = [];
      const envTasks: (() => Promise<void>)[] = [];

      for (const event of data.events as EonetEvent[]) {
        const disasterType = CATEGORY_MAP[event.categories?.[0]?.id ?? ""];
        if (!disasterType) continue;

        for (const geo of event.geometry || []) {
          const coords = geo.coordinates;
          if (!coords || coords.length < 2) continue;
          const [lng, lat] = coords;
          // Filter out garbage placeholder coordinates from EONET
          // (e.g. MOXEE ORCHARD Wildfire returns [1,3] instead of real coords).
          // Real African events never have both |lng|<5 AND |lat|<5.
          if (Math.abs(lng) < 5 && Math.abs(lat) < 6) continue;
          // Africa bounding box
          if (lat < -40 || lat > 40 || lng < -20 || lng > 55) continue;
          // Exclude Asia (Arabian Peninsula, Turkey, Middle East)
          if (lat > 12 && lng > 35) continue;

          const eventDate = geo.date
            ? new Date(geo.date)
            : new Date(event.created || Date.now());
          const daysAgo = Math.round(
            (Date.now() - eventDate.getTime()) / 86400000
          );
          const risk = inferRiskLevel(event);

          const idx = mapped.length;

          // For old events (>= 30 days), skip API and use eco-baseline directly
          if (daysAgo >= 30) {
            const env = await genEnvMetrics(disasterType, risk, lat, lng, true);
            mapped.push({
              id: `eonet-${event.id}-${idx}`,
              lat: +lat.toFixed(4),
              lng: +lng.toFixed(4),
              type: disasterType as DisasterEvent["type"],
              riskLevel: risk,
              location: event.title || getCategoryName(event.categories),
              source: "NASA EONET",
              eventDate: eventDate.toISOString().split("T")[0],
              daysAgo,
              status: event.status,
              description: event.description || "",
              categories:
                event.categories
                  ?.map((c) => c.title || c.id)
                  .join(", ") || "",
              ...env,
            });
          } else {
            mapped.push({
              id: `eonet-${event.id}-${idx}`,
              lat: +lat.toFixed(4),
              lng: +lng.toFixed(4),
              type: disasterType as DisasterEvent["type"],
              riskLevel: risk,
              location: event.title || getCategoryName(event.categories),
              source: "NASA EONET",
              eventDate: eventDate.toISOString().split("T")[0],
              daysAgo,
              status: event.status,
              description: event.description || "",
              categories:
                event.categories
                  ?.map((c) => c.title || c.id)
                  .join(", ") || "",
              envIndex: 50,
              ndvi: 0.3,
              soilMoisture: 30,
              waterStress: 50,
              landDegradation: "Moderate",
            });

            envTasks.push(() =>
              genEnvMetrics(disasterType, risk, lat, lng).then((env) => {
                mapped[idx] = { ...mapped[idx], ...env };
              })
            );
          }
        }
      }

      // Fetch env data in parallel batches of 5 (avoid Open-Meteo rate limiting)
      if (envTasks.length > 0) {
        await runConcurrent(envTasks, 5);
      }

      const result = mapped
        .sort((a, b) => a.daysAgo - b.daysAgo)
        .slice(0, 80);
      if (result.length > 0) {
        apiCache.set(cacheKey, result, 5 * 60_000);
        return result;
      }
    } catch {
      continue;
    }
  }

  return [];
}
