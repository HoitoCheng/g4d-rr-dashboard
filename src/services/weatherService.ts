const API = "https://api.open-meteo.com/v1/forecast";

import { apiCache } from "@/utils/cache";

export interface WeatherPoint {
  lat: number;
  lng: number;
  location: string;
  temperature: number;
  humidity: number;
  precipitation: number;
  windSpeed: number;
  windDirection: number;
  pressure: number;
  cloudCover: number;
  visibility: number;
  /** true when data is synthetic fallback (API call failed) */
  isMockData?: boolean;
}

const AFRICA_CITIES = [
  { lat: -1.2921, lng: 36.8219, location: "Nairobi, Kenya" },
  { lat: 6.5244, lng: 3.3792, location: "Lagos, Nigeria" },
  { lat: -26.2041, lng: 28.0473, location: "Johannesburg, SA" },
  { lat: 9.082, lng: 8.6753, location: "Jos, Nigeria" },
  { lat: 15.5007, lng: 32.5599, location: "Khartoum, Sudan" },
  { lat: -3.3747, lng: 37.3475, location: "Moshi, Tanzania" },
  { lat: 5.6037, lng: -0.187, location: "Accra, Ghana" },
  { lat: 33.8886, lng: 9.5375, location: "Gafsa, Tunisia" },
  { lat: -12.2964, lng: 43.7647, location: "Moroni, Comoros" },
  { lat: -15.4167, lng: 28.2833, location: "Lusaka, Zambia" },
  { lat: 14.6937, lng: -17.4441, location: "Dakar, Senegal" },
  { lat: 3.848, lng: 11.5021, location: "Yaoundé, Cameroon" },
  { lat: 31.1316, lng: 29.9768, location: "Alexandria, Egypt" },
  { lat: -17.8252, lng: 31.0335, location: "Harare, Zimbabwe" },
  { lat: 4.0511, lng: 9.7679, location: "Douala, Cameroon" },
  { lat: -4.3224, lng: 15.3122, location: "Kinshasa, DRC" },
  { lat: 9.024, lng: 38.7469, location: "Addis Ababa, Ethiopia" },
  { lat: -6.1736, lng: 35.7417, location: "Dodoma, Tanzania" },
  { lat: 5.85, lng: -5.3, location: "Gagnoa, Ivory Coast" },
  { lat: 0.3476, lng: 32.5825, location: "Kampala, Uganda" },
];

export interface DailyForecast {
  date: string;
  tempMax: number;
  tempMin: number;
  precipitation: number;
  windSpeed: number;
}

export interface AirQualityData {
  uvIndex: number;
  pm25: number;
  pm10: number;
}

export interface WeatherData {
  current: WeatherPoint[];
  daily: DailyForecast[];
  airQuality: AirQualityData;
}

async function fetchCityWeather(
  lat: number,
  lng: number
): Promise<Omit<WeatherPoint, "location" | "lat" | "lng"> | null> {
  const cacheKey = `weather-city:${lat.toFixed(2)},${lng.toFixed(2)}`;
  const cached = apiCache.get<Omit<WeatherPoint, "location" | "lat" | "lng">>(cacheKey);
  if (cached) return cached;

  const params = [
    "temperature_2m",
    "relative_humidity_2m",
    "precipitation",
    "wind_speed_10m",
    "wind_direction_10m",
    "surface_pressure",
    "cloud_cover",
    "visibility",
  ].join(",");

  try {
    const res = await fetch(
      `${API}?latitude=${lat}&longitude=${lng}&current=${params}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const cur = data.current;
    if (!cur) return null;
    const result = {
      temperature: cur.temperature_2m ?? 25,
      humidity: cur.relative_humidity_2m ?? 50,
      precipitation: cur.precipitation ?? 0,
      windSpeed: cur.wind_speed_10m ?? 0,
      windDirection: cur.wind_direction_10m ?? 0,
      pressure: cur.surface_pressure
        ? Math.round(cur.surface_pressure)
        : 1013,
      cloudCover: cur.cloud_cover ?? 0,
      visibility: cur.visibility ?? 10000,
    };
    apiCache.set(cacheKey, result, 120_000); // cache for 2 minutes
    return result;
  } catch {
    return null;
  }
}

export async function fetchAllWeather(): Promise<WeatherPoint[]> {
  const results: WeatherPoint[] = [];
  let hasFallback = false;
  for (let i = 0; i < AFRICA_CITIES.length; i += 5) {
    const batch = AFRICA_CITIES.slice(i, i + 5);
    const batchResults = await Promise.allSettled(
      batch.map((city) =>
        fetchCityWeather(city.lat, city.lng).then((data) => {
          if (data) {
            return { ...city, ...data, isMockData: false };
          }
          hasFallback = true;
          return {
            ...city,
            temperature: 25 + Math.random() * 10,
            humidity: 40 + Math.random() * 40,
            precipitation: Math.random() * 5,
            windSpeed: 5 + Math.random() * 15,
            windDirection: Math.random() * 360,
            pressure: 1013,
            cloudCover: Math.random() * 100,
            visibility: 5000 + Math.random() * 10000,
            isMockData: true,
          };
        })
      )
    );
    for (const r of batchResults) {
      if (r.status === "fulfilled") results.push(r.value);
    }
    if (i + 5 < AFRICA_CITIES.length)
      await new Promise((r) => setTimeout(r, 200));
  }
  if (hasFallback) {
    console.warn("[weatherService] Some weather data is synthetic — API call failed for one or more cities");
  }
  return results;
}

export async function fetchDailyForecast(): Promise<DailyForecast[]> {
  try {
    const center = { lat: 5, lng: 20 };
    const res = await fetch(
      `${API}?latitude=${center.lat}&longitude=${center.lng}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=auto&forecast_days=10`
    );
    if (!res.ok) return mockDailyForecast();
    const data = await res.json();
    const daily = data.daily;
    if (!daily || !daily.time) return mockDailyForecast();
    return daily.time.map((date: string, i: number) => ({
      date,
      tempMax: daily.temperature_2m_max[i] ?? 30,
      tempMin: daily.temperature_2m_min[i] ?? 20,
      precipitation: daily.precipitation_sum[i] ?? 0,
      windSpeed: daily.wind_speed_10m_max[i] ?? 10,
    }));
  } catch {
    return mockDailyForecast();
  }
}

function mockDailyForecast(): DailyForecast[] {
  return Array.from({ length: 10 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      date: d.toISOString().split("T")[0],
      tempMax: 28 + Math.round(Math.sin(i) * 5),
      tempMin: 18 + Math.round(Math.cos(i) * 3),
      precipitation: Math.max(0, Math.round(Math.random() * 15)),
      windSpeed: Math.round(5 + Math.random() * 20),
    };
  });
}

export function generateMockWeather(): WeatherPoint[] {
  return AFRICA_CITIES.map((city) => ({
    ...city,
    temperature: 25 + Math.random() * 15,
    humidity: 40 + Math.random() * 50,
    precipitation: Math.random() * 8,
    windSpeed: 3 + Math.random() * 25,
    windDirection: Math.random() * 360,
    pressure: 1010 + Math.round(Math.random() * 10),
    cloudCover: Math.round(Math.random() * 100),
    visibility: 3000 + Math.random() * 12000,
  }));
}

export { AFRICA_CITIES };

export async function fetchSoilMoisture(
  lat: number,
  lng: number
): Promise<{ soilMoisture0_10: number; soilMoisture10_40: number } | null> {
  try {
    const res = await fetch(
      `${API}?latitude=${lat}&longitude=${lng}&current=soil_moisture_0_to_10cm,soil_moisture_10_to_40cm`,
      { signal: AbortSignal.timeout(3000) }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const cur = data.current;
    if (!cur) return null;
    return {
      soilMoisture0_10: cur.soil_moisture_0_to_10cm ?? 0,
      soilMoisture10_40: cur.soil_moisture_10_to_40cm ?? 0,
    };
  } catch {
    return null;
  }
}
