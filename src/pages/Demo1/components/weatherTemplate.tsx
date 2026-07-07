/**
 * Shared weather data hook — used by WeatherGrid, WeatherContent, WeatherPopup.
 *
 * Extracted so all consumers fetch once and share the same state shape.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import {
  fetchAllWeather,
  fetchDailyForecast,
  type WeatherPoint,
  type DailyForecast,
} from "@/services/weatherService";

export function useWeatherData(_template: number) {
  const [weather, setWeather] = useState<WeatherPoint[]>([]);
  const [forecast, setForecast] = useState<DailyForecast[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMockData, setHasMockData] = useState(false);
  const mountedRef = useRef(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setHasMockData(false);
    try {
      const [w, f] = await Promise.all([fetchAllWeather(), fetchDailyForecast()]);
      if (!mountedRef.current) return;
      setWeather(w);
      setForecast(f);
      setHasMockData(w.some((wp) => wp.isMockData));
    } catch (e) {
      if (!mountedRef.current) return;
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    load();
    const interval = setInterval(load, 300000);
    return () => {
      mountedRef.current = false;
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load]);

  return { weather, forecast, loading, error, hasMockData, refetch: load };
}

export function useWeatherHelpers(weather: WeatherPoint[], _forecast: DailyForecast[]) {
  const avg = (fn: (w: WeatherPoint) => number) =>
    weather.length ? weather.reduce((s, w) => s + fn(w), 0) / weather.length : 0;
  const avgT = avg((w) => w.temperature);
  const avgH = avg((w) => w.humidity);
  const avgW = avg((w) => w.windSpeed);
  const avgP = avg((w) => w.pressure);
  const avgV = avg((w) => w.visibility);
  const avgC = avg((w) => w.cloudCover);
  const sumP = weather.reduce((s, w) => s + w.precipitation, 0);
  const maxP = Math.max(0.1, ...weather.map((w) => w.precipitation));
  const sorted = (fn: (w: WeatherPoint) => number, asc = false) =>
    [...weather].sort((a, b) => (asc ? fn(a) - fn(b) : fn(b) - fn(a)));
  const cityNames = (arr: WeatherPoint[]) => arr.map((w) => w.location.split(",")[0]);
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return { avg, avgT, avgH, avgW, avgP, avgV, avgC, sumP, maxP, sorted, cityNames, dayNames };
}

export type { WeatherPoint, DailyForecast };
