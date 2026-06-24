import { describe, it, expect } from "vitest";
import { generateMockWeather, AFRICA_CITIES } from "@/services/weatherService";

describe("generateMockWeather", () => {
  it("returns one entry per city", () => {
    const result = generateMockWeather();
    expect(result).toHaveLength(AFRICA_CITIES.length);
  });

  it("has correct shape", () => {
    const result = generateMockWeather();
    for (const w of result) {
      expect(w).toHaveProperty("lat");
      expect(w).toHaveProperty("lng");
      expect(w).toHaveProperty("location");
      expect(w).toHaveProperty("temperature");
      expect(w).toHaveProperty("humidity");
      expect(w).toHaveProperty("precipitation");
      expect(w).toHaveProperty("windSpeed");
      expect(w).toHaveProperty("pressure");
      expect(w).toHaveProperty("cloudCover");
      expect(w).toHaveProperty("visibility");
    }
  });

  it("temperature is in realistic range", () => {
    const result = generateMockWeather();
    for (const w of result) {
      expect(w.temperature).toBeGreaterThan(20);
      expect(w.temperature).toBeLessThan(50);
    }
  });

  it("humidity is in valid range", () => {
    const result = generateMockWeather();
    for (const w of result) {
      expect(w.humidity).toBeGreaterThan(30);
      expect(w.humidity).toBeLessThan(100);
    }
  });

  it("wind speed is positive", () => {
    const result = generateMockWeather();
    for (const w of result) {
      expect(w.windSpeed).toBeGreaterThan(0);
      expect(w.windSpeed).toBeLessThan(50);
    }
  });
});

describe("AFRICA_CITIES", () => {
  it("has 20 cities", () => {
    expect(AFRICA_CITIES).toHaveLength(20);
  });

  it("all cities have required fields", () => {
    for (const city of AFRICA_CITIES) {
      expect(city).toHaveProperty("lat");
      expect(city).toHaveProperty("lng");
      expect(city).toHaveProperty("location");
    }
  });
});
