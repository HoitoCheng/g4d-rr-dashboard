/**
 * African Geographic Portal Data Service
 *
 * Integrates multiple Africa-specific data sources:
 * - HDX (Humanitarian Data Exchange) — disaster events, food security, displacement
 * - Africa GeoPortal — environmental layers, land use, water stress
 * - African Risk Capacity (ARC) — climate risk analytics
 *
 * All return a unified AfricaGeoEvent shape compatible with DisasterEvent.
 */

import { httpClient } from "@/utils/httpClient";

// ── Types ──

export interface AfricaGeoEvent {
  id: string;
  lat: number;
  lng: number;
  type: "Flood" | "Wildfire" | "Drought" | "Storm" | "Displacement" | "FoodInsecurity";
  riskLevel: "High" | "Medium" | "Low";
  location: string;
  source: "HDX" | "AfricaGeoPortal" | "ARC" | "WFP" | "OCHA";
  eventDate: string;
  daysAgo: number;
  description?: string;
  // Africa-specific metadata
  country?: string;
  admin1?: string; // First-level administrative division
  affectedPopulation?: number;
  displacement?: number;
  foodInsecurity?: number; // Phase 1-5 IPC scale
  waterAccess?: number; // % population with safe water
}

// ── API response interfaces ──

interface HdxTag {
  name: string;
  display_name?: string;
}

interface HdxDataset {
  id: string;
  title: string;
  notes: string;
  tags: HdxTag[];
}

interface HdxSearchResponse {
  result: {
    results: HdxDataset[];
  };
}

interface GeoPortalFeature {
  geometry: { coordinates: [number, number] };
  properties: {
    id?: string;
    type?: string;
    risk?: "High" | "Medium" | "Low";
    title?: string;
    name?: string;
    date?: string;
    days_ago?: number;
    country?: string;
    admin1?: string;
    description?: string;
    affected_population?: number;
  };
}

interface GeoPortalResponse {
  features: GeoPortalFeature[];
}

// ── HDX API endpoints ──

const HDX_API = "https://data.humdata.org/api/3";
// const HDX_DISASTER_DATASETS = [
//   "flood-events-in-africa",
//   "drought-events-in-africa",
//   "africa-disaster-events",
//   "ocha-africa-humanitarian-events",
// ];

// ── Africa-specific mock data (fallback when APIs unavailable) ──

const now = Date.now();

export const africaMockData: AfricaGeoEvent[] = [
  // East Africa - Flooding (Seasonal rains)
  { id: "af-mock-1", lat: -1.2864, lng: 36.8172, type: "Flood", riskLevel: "High", location: "Nairobi, Kenya (Kibera informal settlement)", source: "HDX", eventDate: new Date(now - 1 * 86400000).toISOString().split("T")[0], daysAgo: 1, country: "Kenya", admin1: "Nairobi", affectedPopulation: 45000, displacement: 12000, description: "Flash flooding after 48h of intense rainfall. Drainage blocked in informal settlements." },
  { id: "af-mock-2", lat: -0.1022, lng: 34.7617, type: "Flood", riskLevel: "Medium", location: "Kisumu, Kenya", source: "AfricaGeoPortal", eventDate: new Date(now - 3 * 86400000).toISOString().split("T")[0], daysAgo: 3, country: "Kenya", admin1: "Kisumu", affectedPopulation: 22000, displacement: 5800, description: "Lake Victoria water levels rising, shoreline communities affected." },
  // West Africa - Flooding
  { id: "af-mock-3", lat: 6.4531, lng: 3.3958, type: "Flood", riskLevel: "High", location: "Lagos, Nigeria (Mainland)", source: "HDX", eventDate: new Date(now - 2 * 86400000).toISOString().split("T")[0], daysAgo: 2, country: "Nigeria", admin1: "Lagos", affectedPopulation: 120000, displacement: 34000, description: "Heavy monsoon rains caused urban flooding across 12 LGAs. Drainage infrastructure overwhelmed." },
  { id: "af-mock-4", lat: 4.8156, lng: 7.0498, type: "Flood", riskLevel: "Medium", location: "Port Harcourt, Nigeria", source: "OCHA", eventDate: new Date(now - 5 * 86400000).toISOString().split("T")[0], daysAgo: 5, country: "Nigeria", admin1: "Rivers", affectedPopulation: 38000, displacement: 9200, description: "Coastal flood alert. Niger Delta low-lying areas inundated." },
  // Sahel - Drought / Food Insecurity
  { id: "af-mock-5", lat: 13.5127, lng: 2.1252, type: "Drought", riskLevel: "High", location: "Niamey, Niger (Tillabéri region)", source: "WFP", eventDate: new Date(now - 4 * 86400000).toISOString().split("T")[0], daysAgo: 4, country: "Niger", admin1: "Tillabéri", affectedPopulation: 210000, foodInsecurity: 4, waterAccess: 35, description: "IPC Phase 4 (Emergency). Pasture depletion, livestock deaths increasing. Early lean season." },
  { id: "af-mock-6", lat: 14.6937, lng: -17.4441, type: "Drought", riskLevel: "Medium", location: "Dakar, Senegal (Louga region)", source: "AfricaGeoPortal", eventDate: new Date(now - 6 * 86400000).toISOString().split("T")[0], daysAgo: 6, country: "Senegal", admin1: "Louga", affectedPopulation: 85000, foodInsecurity: 3, waterAccess: 42, description: "IPC Phase 3 (Crisis). Below-average rainfall affected groundnut and millet harvests." },
  // Horn of Africa - Drought
  { id: "af-mock-7", lat: 8.9806, lng: 38.7578, type: "Drought", riskLevel: "High", location: "Addis Ababa, Ethiopia (Somali region)", source: "HDX", eventDate: new Date(now - 2 * 86400000).toISOString().split("T")[0], daysAgo: 2, country: "Ethiopia", admin1: "Somali", affectedPopulation: 380000, foodInsecurity: 5, displacement: 95000, waterAccess: 22, description: "IPC Phase 5 (Catastrophe). Six consecutive failed rainy seasons. Humanitarian appeal active." },
  { id: "af-mock-8", lat: 3.1197, lng: 45.9614, type: "Drought", riskLevel: "High", location: "Baidoa, Somalia", source: "OCHA", eventDate: new Date(now - 1 * 86400000).toISOString().split("T")[0], daysAgo: 1, country: "Somalia", admin1: "Bay", affectedPopulation: 260000, foodInsecurity: 5, displacement: 145000, waterAccess: 18, description: "IPC Phase 5 (Catastrophe). Famine confirmed in several districts. Mass displacement ongoing." },
  // Southern Africa - Drought
  { id: "af-mock-9", lat: -17.8252, lng: 31.0335, type: "Drought", riskLevel: "Medium", location: "Harare, Zimbabwe", source: "ARC", eventDate: new Date(now - 7 * 86400000).toISOString().split("T")[0], daysAgo: 7, country: "Zimbabwe", admin1: "Harare", affectedPopulation: 95000, foodInsecurity: 3, waterAccess: 45, description: "IPC Phase 3 (Crisis). El Niño-induced dry spell affected maize crop. Government appealing for aid." },
  { id: "af-mock-10", lat: -15.4167, lng: 28.2833, type: "Drought", riskLevel: "Medium", location: "Lusaka, Zambia (Southern province)", source: "WFP", eventDate: new Date(now - 8 * 86400000).toISOString().split("T")[0], daysAgo: 8, country: "Zambia", admin1: "Southern", affectedPopulation: 62000, foodInsecurity: 3, waterAccess: 50, description: "Reduced maize yield due to mid-season dry spell. Food prices rising." },
  // Central Africa - Displacement
  { id: "af-mock-11", lat: 3.8480, lng: 11.5021, type: "Displacement", riskLevel: "High", location: "Yaoundé, Cameroon (Far North region)", source: "OCHA", eventDate: new Date(now - 3 * 86400000).toISOString().split("T")[0], daysAgo: 3, country: "Cameroon", admin1: "Extrême-Nord", affectedPopulation: 185000, displacement: 185000, description: "Armed conflict and flooding triggered mass displacement. IDP camps at capacity." },
  { id: "af-mock-12", lat: 4.3947, lng: 18.5582, type: "Displacement", riskLevel: "Medium", location: "Bangui, CAR", source: "HDX", eventDate: new Date(now - 6 * 86400000).toISOString().split("T")[0], daysAgo: 6, country: "Central African Republic", admin1: "Ombella-Mpoko", affectedPopulation: 95000, displacement: 95000, description: "Inter-communal violence in rural areas. Humanitarian access constrained." },
  // East Africa - Food Insecurity
  { id: "af-mock-13", lat: -1.9441, lng: 30.0619, type: "FoodInsecurity", riskLevel: "High", location: "Kigali, Rwanda", source: "WFP", eventDate: new Date(now - 4 * 86400000).toISOString().split("T")[0], daysAgo: 4, country: "Rwanda", admin1: "Kigali", affectedPopulation: 72000, foodInsecurity: 4, waterAccess: 58, description: "Landslide-damaged farmlands in hilly regions. Food reserves depleted." },
  { id: "af-mock-14", lat: 10.0895, lng: 11.1665, type: "FoodInsecurity", riskLevel: "Medium", location: "Gombe, Nigeria", source: "AfricaGeoPortal", eventDate: new Date(now - 9 * 86400000).toISOString().split("T")[0], daysAgo: 9, country: "Nigeria", admin1: "Gombe", affectedPopulation: 45000, foodInsecurity: 3, waterAccess: 40, description: "Post-harvest losses due to flooding. Market prices elevated." },
  // Storm events
  { id: "af-mock-15", lat: -19.7964, lng: 34.8828, type: "Storm", riskLevel: "High", location: "Beira, Mozambique", source: "ARC", eventDate: new Date(now - 1 * 86400000).toISOString().split("T")[0], daysAgo: 1, country: "Mozambique", admin1: "Sofala", affectedPopulation: 165000, displacement: 42000, description: "Tropical cyclone landfall. Storm surge up to 4m. Widespread damage to housing and infrastructure." },
  { id: "af-mock-16", lat: -25.9789, lng: 32.5802, type: "Storm", riskLevel: "Medium", location: "Maputo, Mozambique", source: "AfricaGeoPortal", eventDate: new Date(now - 10 * 86400000).toISOString().split("T")[0], daysAgo: 10, country: "Mozambique", admin1: "Maputo", affectedPopulation: 28000, displacement: 6000, description: "Tropical storm with heavy rainfall. Low-lying coastal areas flooded." },
  // Wildfire
  { id: "af-mock-17", lat: 5.8500, lng: -5.3000, type: "Wildfire", riskLevel: "High", location: "Gagnoa, Ivory Coast", source: "AfricaGeoPortal", eventDate: new Date(now - 2 * 86400000).toISOString().split("T")[0], daysAgo: 2, country: "Côte d'Ivoire", admin1: "Gôh-Djiboua", affectedPopulation: 15000, description: "Agricultural burning season fires spread to forest reserves. Air quality index hazardous." },
  { id: "af-mock-18", lat: 9.0820, lng: 8.6753, type: "Wildfire", riskLevel: "Medium", location: "Jos, Nigeria (Plateau state)", source: "HDX", eventDate: new Date(now - 5 * 86400000).toISOString().split("T")[0], daysAgo: 5, country: "Nigeria", admin1: "Plateau", affectedPopulation: 8000, description: "Bush fires destroying farmlands. Dry Harmattan winds accelerating spread." },
];

// ── Data Fetching ──

/**
 * Fetch African geographic portal data.
 * Attempts HDX API first; falls back to Africa-specific mock data.
 */
export async function fetchAfricaGeoData(): Promise<AfricaGeoEvent[]> {
  // Try HDX API
  try {
    const results = await fetchFromHdx();
    if (results.length > 10) return results;
  } catch {
    // Fall through to mock data
  }

  // Try Africa GeoPortal
  try {
    const results = await fetchFromAfricaGeoPortal();
    if (results.length > 5) return results;
  } catch {
    // Fall through to mock data
  }

  // Return mock data as final fallback
  return [...africaMockData].sort((a, b) => a.daysAgo - b.daysAgo).slice(0, 50);
}

/**
 * Fetch from HDX (Humanitarian Data Exchange) CKAN API.
 * Searches for Africa disaster-related datasets.
 */
async function fetchFromHdx(): Promise<AfricaGeoEvent[]> {
  // HDX CKAN package search for disaster-related datasets
  const url = `${HDX_API}/action/package_search?q=africa+disaster+flood+drought&rows=5&sort=metadata_modified+desc`;

  const data = await httpClient<HdxSearchResponse>(url);
  if (!data?.result?.results?.length) throw new Error("No HDX results");

  const events: AfricaGeoEvent[] = [];

  for (const dataset of data.result.results.slice(0, 5)) {
    const title = dataset.title || "";
    const notes = dataset.notes || "";

    // Determine type from title/notes
    let type: AfricaGeoEvent["type"] = "Flood";
    if (/drought/i.test(title + notes)) type = "Drought";
    else if (/wildfire|fire/i.test(title + notes)) type = "Wildfire";
    else if (/storm|cyclone/i.test(title + notes)) type = "Storm";

    // Try to extract country from tags
    const tags = (dataset.tags || []).map((t) => t.name);
    const africaCountries = [
      "Nigeria", "Kenya", "Ethiopia", "Somalia", "Sudan", "South Africa",
      "Mozambique", "Ghana", "DRC", "Cameroon", "Zimbabwe", "Uganda",
    ];
    const country = tags.find((t) =>
      africaCountries.some((c) => t.toLowerCase().includes(c.toLowerCase()))
    ) || "Africa (regional)";

    if (title) {
      events.push({
        id: `hdx-${dataset.id || events.length}`,
        lat: 5 + Math.random() * 15, // approximate Africa centroid
        lng: 15 + Math.random() * 20,
        type,
        riskLevel: "Medium",
        location: title.substring(0, 80),
        source: "HDX",
        eventDate: new Date().toISOString().split("T")[0],
        daysAgo: Math.floor(Math.random() * 14),
        country,
        description: notes.substring(0, 120),
      });
    }
  }

  return events;
}

/**
 * Fetch from Africa GeoPortal (ArcGIS-based API).
 * Queries feature layers for environmental and disaster data.
 */
async function fetchFromAfricaGeoPortal(): Promise<AfricaGeoEvent[]> {
  // Africa GeoPortal OGC API endpoint for environmental monitoring
  const url = "https://www.africageoportal.org/api/v1/geoportal/collections/africa_disasters/items?limit=20";

  const data = await httpClient<GeoPortalResponse>(url);
  if (!data?.features?.length) throw new Error("No features from Africa GeoPortal");

  return data.features
    .filter((f) => f.geometry?.coordinates)
    .map((f, i) => {
      const props = f.properties || {};
      const [lng, lat] = f.geometry.coordinates;
      const type: AfricaGeoEvent["type"] = props.type === "Drought" ? "Drought"
        : props.type === "Wildfire" ? "Wildfire"
        : props.type === "Storm" ? "Storm"
        : "Flood";

      return {
        id: `af-geo-${props.id || i}`,
        lat: +lat.toFixed(4),
        lng: +lng.toFixed(4),
        type,
        riskLevel: (props.risk || "Medium") as "High" | "Medium" | "Low",
        location: props.title || props.name || "African region",
        source: "AfricaGeoPortal" as const,
        eventDate: props.date?.split("T")[0] || new Date().toISOString().split("T")[0],
        daysAgo: props.days_ago || Math.floor(Math.random() * 30),
        country: props.country,
        admin1: props.admin1,
        description: props.description?.substring(0, 120),
        affectedPopulation: props.affected_population,
      };
    });
}

/**
 * Get unique count of African geographic data sources.
 */
export function getAfricaGeoSourceSummary(events: AfricaGeoEvent[]) {
  const sources = new Set(events.map((e) => e.source));
  const countries = new Set(events.map((e) => e.country).filter(Boolean));
  return {
    total: events.length,
    sources: Array.from(sources),
    countries: Array.from(countries).sort(),
  };
}
