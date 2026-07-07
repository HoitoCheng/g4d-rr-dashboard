// ── Africa Disaster Monitoring Data ──
// Curated fallback disaster statistics used when live APIs are unavailable.

import type { DisasterEvent } from "@/services/eonetService";

const now = Date.now();

export const mockData: DisasterEvent[] = [
  { id: "mock-1", lat: -1.2921, lng: 36.8219, type: "Flood", riskLevel: "High", location: "Nairobi, Kenya", source: "Mock", eventDate: new Date(now - 86400000).toISOString().split("T")[0], daysAgo: 1, envIndex: 38, ndvi: 0.42, soilMoisture: 68, waterStress: 72, landDegradation: "Severe" },
  { id: "mock-2", lat: 6.5244, lng: 3.3792, type: "Flood", riskLevel: "High", location: "Lagos, Nigeria", source: "Mock", eventDate: new Date(now - 2 * 86400000).toISOString().split("T")[0], daysAgo: 2, envIndex: 32, ndvi: 0.35, soilMoisture: 75, waterStress: 80, landDegradation: "Severe" },
  { id: "mock-3", lat: -26.2041, lng: 28.0473, type: "Drought", riskLevel: "Medium", location: "Johannesburg, SA", source: "Mock", eventDate: new Date(now - 3 * 86400000).toISOString().split("T")[0], daysAgo: 3, envIndex: 45, ndvi: 0.22, soilMoisture: 28, waterStress: 65, landDegradation: "Moderate" },
  { id: "mock-4", lat: 9.0820, lng: 8.6753, type: "Wildfire", riskLevel: "High", location: "Jos, Nigeria", source: "Mock", eventDate: new Date(now - 4 * 86400000).toISOString().split("T")[0], daysAgo: 4, envIndex: 28, ndvi: 0.18, soilMoisture: 22, waterStress: 78, landDegradation: "Severe" },
  { id: "mock-5", lat: 15.5007, lng: 32.5599, type: "Drought", riskLevel: "High", location: "Khartoum, Sudan", source: "Mock", eventDate: new Date(now - 5 * 86400000).toISOString().split("T")[0], daysAgo: 5, envIndex: 22, ndvi: 0.08, soilMoisture: 12, waterStress: 92, landDegradation: "Critical" },
  { id: "mock-6", lat: -3.3747, lng: 37.3475, type: "Flood", riskLevel: "Low", location: "Moshi, Tanzania", source: "Mock", eventDate: new Date(now - 6 * 86400000).toISOString().split("T")[0], daysAgo: 6, envIndex: 62, ndvi: 0.55, soilMoisture: 62, waterStress: 35, landDegradation: "Low" },
  { id: "mock-7", lat: 5.6037, lng: -0.1870, type: "Flood", riskLevel: "Medium", location: "Accra, Ghana", source: "Mock", eventDate: new Date(now - 7 * 86400000).toISOString().split("T")[0], daysAgo: 7, envIndex: 52, ndvi: 0.48, soilMoisture: 65, waterStress: 55, landDegradation: "Moderate" },
  { id: "mock-8", lat: 33.8886, lng: 9.5375, type: "Wildfire", riskLevel: "Low", location: "Gafsa, Tunisia", source: "Mock", eventDate: new Date(now - 8 * 86400000).toISOString().split("T")[0], daysAgo: 8, envIndex: 48, ndvi: 0.25, soilMoisture: 18, waterStress: 58, landDegradation: "Moderate" },
  { id: "mock-9", lat: -12.2964, lng: 43.7647, type: "Drought", riskLevel: "Medium", location: "Moroni, Comoros", source: "Mock", eventDate: new Date(now - 9 * 86400000).toISOString().split("T")[0], daysAgo: 9, envIndex: 42, ndvi: 0.30, soilMoisture: 32, waterStress: 62, landDegradation: "Moderate" },
  { id: "mock-10", lat: -15.4167, lng: 28.2833, type: "Drought", riskLevel: "High", location: "Lusaka, Zambia", source: "Mock", eventDate: new Date(now - 10 * 86400000).toISOString().split("T")[0], daysAgo: 10, envIndex: 35, ndvi: 0.20, soilMoisture: 25, waterStress: 75, landDegradation: "Severe" },
  { id: "mock-11", lat: 14.6937, lng: -17.4441, type: "Flood", riskLevel: "Medium", location: "Dakar, Senegal", source: "Mock", eventDate: new Date(now - 11 * 86400000).toISOString().split("T")[0], daysAgo: 11, envIndex: 50, ndvi: 0.38, soilMoisture: 58, waterStress: 48, landDegradation: "Moderate" },
  { id: "mock-12", lat: 3.8480, lng: 11.5021, type: "Wildfire", riskLevel: "High", location: "Yaoundé, Cameroon", source: "Mock", eventDate: new Date(now - 12 * 86400000).toISOString().split("T")[0], daysAgo: 12, envIndex: 30, ndvi: 0.15, soilMoisture: 20, waterStress: 70, landDegradation: "Severe" },
  { id: "mock-13", lat: 31.1316, lng: 29.9768, type: "Flood", riskLevel: "Low", location: "Alexandria, Egypt", source: "Mock", eventDate: new Date(now - 13 * 86400000).toISOString().split("T")[0], daysAgo: 13, envIndex: 55, ndvi: 0.32, soilMoisture: 55, waterStress: 42, landDegradation: "Low" },
  { id: "mock-14", lat: -17.8252, lng: 31.0335, type: "Drought", riskLevel: "Medium", location: "Harare, Zimbabwe", source: "Mock", eventDate: new Date(now - 14 * 86400000).toISOString().split("T")[0], daysAgo: 14, envIndex: 40, ndvi: 0.24, soilMoisture: 30, waterStress: 68, landDegradation: "Moderate" },
  { id: "mock-15", lat: 4.0511, lng: 9.7679, type: "Flood", riskLevel: "High", location: "Douala, Cameroon", source: "Mock", eventDate: new Date(now - 15 * 86400000).toISOString().split("T")[0], daysAgo: 15, envIndex: 34, ndvi: 0.40, soilMoisture: 72, waterStress: 76, landDegradation: "Severe" },
  { id: "mock-16", lat: -4.3224, lng: 15.3122, type: "Wildfire", riskLevel: "Low", location: "Kinshasa, DRC", source: "Mock", eventDate: new Date(now - 16 * 86400000).toISOString().split("T")[0], daysAgo: 16, envIndex: 44, ndvi: 0.28, soilMoisture: 35, waterStress: 52, landDegradation: "Moderate" },
  { id: "mock-17", lat: 9.0240, lng: 38.7469, type: "Drought", riskLevel: "High", location: "Addis Ababa, Ethiopia", source: "Mock", eventDate: new Date(now - 17 * 86400000).toISOString().split("T")[0], daysAgo: 17, envIndex: 25, ndvi: 0.10, soilMoisture: 15, waterStress: 88, landDegradation: "Critical" },
  { id: "mock-18", lat: -6.1736, lng: 35.7417, type: "Flood", riskLevel: "Medium", location: "Dodoma, Tanzania", source: "Mock", eventDate: new Date(now - 18 * 86400000).toISOString().split("T")[0], daysAgo: 18, envIndex: 48, ndvi: 0.45, soilMoisture: 60, waterStress: 45, landDegradation: "Moderate" },
  { id: "mock-19", lat: 5.8500, lng: -5.3000, type: "Wildfire", riskLevel: "High", location: "Gagnoa, Ivory Coast", source: "Mock", eventDate: new Date(now - 19 * 86400000).toISOString().split("T")[0], daysAgo: 19, envIndex: 33, ndvi: 0.16, soilMoisture: 24, waterStress: 74, landDegradation: "Severe" },
  { id: "mock-20", lat: 0.3476, lng: 32.5825, type: "Flood", riskLevel: "Medium", location: "Kampala, Uganda", source: "Mock", eventDate: new Date(now - 20 * 86400000).toISOString().split("T")[0], daysAgo: 20, envIndex: 46, ndvi: 0.50, soilMoisture: 66, waterStress: 58, landDegradation: "Moderate" },
];

// ── Stats utilities ──

export function getTypeCounts(data: DisasterEvent[]): Record<string, number> {
  return { Flood: data.filter(d => d.type === 'Flood').length, Wildfire: data.filter(d => d.type === 'Wildfire').length, Drought: data.filter(d => d.type === 'Drought').length }
}

export function getRiskCounts(data: DisasterEvent[]): Record<string, number> {
  return { High: data.filter(d => d.riskLevel === 'High').length, Medium: data.filter(d => d.riskLevel === 'Medium').length, Low: data.filter(d => d.riskLevel === 'Low').length }
}

export function getAvgEnvIndex(data: DisasterEvent[]) {
  const withEnv = data.filter(d => d.envIndex !== undefined)
  return withEnv.length > 0 ? Math.round(withEnv.reduce((s, d) => s + d.envIndex!, 0) / withEnv.length) : 0
}

export function getLandDegradationCounts(data: DisasterEvent[]) {
  return {
    Critical: data.filter(d => d.landDegradation === 'Critical').length,
    Severe: data.filter(d => d.landDegradation === 'Severe').length,
    Moderate: data.filter(d => d.landDegradation === 'Moderate').length,
    Low: data.filter(d => d.landDegradation === 'Low' || !d.landDegradation).length,
  }
}

// Simple seeded PRNG (mulberry32)
function mulberry32(a: number) {
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export function getMonthlyCounts(
  data: DisasterEvent[],
  months: number = 6,
  seed?: number
) {
  // Simulate monthly distribution based on type proportions
  const typeCounts = getTypeCounts(data);
  const total = data.length;
  const rng = seed !== undefined ? mulberry32(seed) : Math.random;
  const perMonth = Math.round(total / months);
  return Array.from({ length: months }, (_, i) => {
    const month = i + 1;
    return {
      month: `${month}`.padStart(2, '0'),
      Flood: Math.round(perMonth * (typeCounts.Flood / total) * (0.7 + rng() * 0.6)),
      Wildfire: Math.round(perMonth * (typeCounts.Wildfire / total) * (0.7 + rng() * 0.6)),
      Drought: Math.round(perMonth * (typeCounts.Drought / total) * (0.7 + rng() * 0.6)),
    };
  });
}

export function getRegionBreakdown(data: DisasterEvent[]) {
  const regions: Record<string, { total: number; types: Record<string, number> }> = {}
  data.forEach(d => {
    const region = d.location.split(', ')[1] || 'Other'
    if (!regions[region]) regions[region] = { total: 0, types: {} }
    regions[region].total++
    regions[region].types[d.type] = (regions[region].types[d.type] || 0) + 1
  })
  return regions
}

export function getEnvStats(data: DisasterEvent[]) {
  const withEnv = data.filter(d => d.envIndex !== undefined)
  return {
    avgNdvi: withEnv.length > 0 ? (withEnv.reduce((s, d) => s + (d.ndvi || 0), 0) / withEnv.length).toFixed(2) : '0',
    avgMoisture: withEnv.length > 0 ? Math.round(withEnv.reduce((s, d) => s + (d.soilMoisture || 0), 0) / withEnv.length) : 0,
    avgWaterStress: withEnv.length > 0 ? Math.round(withEnv.reduce((s, d) => s + (d.waterStress || 0), 0) / withEnv.length) : 0,
  }
}
