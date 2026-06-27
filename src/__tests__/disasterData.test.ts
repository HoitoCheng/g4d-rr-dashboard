import { describe, it, expect } from "vitest";
import {
  getTypeCounts,
  getRiskCounts,
  getAvgEnvIndex,
  getLandDegradationCounts,
  getMonthlyCounts,
  getRegionBreakdown,
  getEnvStats,
  mockData,
} from "@/disasterData";

describe("getTypeCounts", () => {
  it("returns zeros for empty data", () => {
    expect(getTypeCounts([])).toEqual({ Flood: 0, Wildfire: 0, Drought: 0 });
  });

  it("counts correctly for mixed data", () => {
    const result = getTypeCounts(mockData);
    expect(result.Flood).toBe(9);
    expect(result.Wildfire).toBe(5);
    expect(result.Drought).toBe(6);
  });

  it("totals match input length", () => {
    const result = getTypeCounts(mockData);
    expect(result.Flood + result.Wildfire + result.Drought).toBe(mockData.length);
  });
});

describe("getRiskCounts", () => {
  it("returns zeros for empty data", () => {
    expect(getRiskCounts([])).toEqual({ High: 0, Medium: 0, Low: 0 });
  });

  it("counts correctly for mock data", () => {
    const result = getRiskCounts(mockData);
    expect(result.High).toBe(9);
    expect(result.Medium).toBe(7);
    expect(result.Low).toBe(4);
  });

  it("totals match input length", () => {
    const result = getRiskCounts(mockData);
    expect(result.High + result.Medium + result.Low).toBe(mockData.length);
  });
});

describe("getAvgEnvIndex", () => {
  it("returns 0 for empty data", () => {
    expect(getAvgEnvIndex([])).toBe(0);
  });

  it("calculates correct average", () => {
    const data: import("@/services/eonetService").DisasterEvent[] = [
      { id: "1", lat: 0, lng: 0, type: "Flood", riskLevel: "High", location: "A", source: "Mock", eventDate: "2024-01-01", daysAgo: 1, envIndex: 50 },
      { id: "2", lat: 0, lng: 0, type: "Flood", riskLevel: "High", location: "B", source: "Mock", eventDate: "2024-01-01", daysAgo: 1, envIndex: 80 },
    ];
    expect(getAvgEnvIndex(data)).toBe(65);
  });

  it("skips events without envIndex", () => {
    const data: import("@/services/eonetService").DisasterEvent[] = [
      { id: "1", lat: 0, lng: 0, type: "Flood", riskLevel: "High", location: "A", source: "Mock", eventDate: "2024-01-01", daysAgo: 1, landDegradation: "Low" },
      { id: "2", lat: 0, lng: 0, type: "Flood", riskLevel: "High", location: "B", source: "Mock", eventDate: "2024-01-01", daysAgo: 1, envIndex: 60, landDegradation: "Moderate" },
    ];
    expect(getAvgEnvIndex(data)).toBe(60);
  });
});

describe("getLandDegradationCounts", () => {
  it("counts all levels", () => {
    const result = getLandDegradationCounts(mockData);
    expect(result.Critical).toBe(2);
    expect(result.Severe).toBe(7);
    expect(result.Moderate).toBe(9);
    expect(result.Low).toBe(2);
  });

  it("totals match input length", () => {
    const result = getLandDegradationCounts(mockData);
    expect(result.Critical + result.Severe + result.Moderate + result.Low).toBe(mockData.length);
  });
});

describe("getMonthlyCounts", () => {
  it("returns correct number of months", () => {
    const result = getMonthlyCounts(mockData, 6);
    expect(result).toHaveLength(6);
  });

  it("deterministic with seed", () => {
    const r1 = getMonthlyCounts(mockData, 6, 42);
    const r2 = getMonthlyCounts(mockData, 6, 42);
    expect(r1).toEqual(r2);
  });

  it("different seeds produce different results", () => {
    const r1 = getMonthlyCounts(mockData, 6, 1);
    const r2 = getMonthlyCounts(mockData, 6, 2);
    expect(r1).not.toEqual(r2);
  });

  it("counts roughly proportional to input data", () => {
    const result = getMonthlyCounts(mockData, 6, 42);
    const total = result.reduce((s, m) => s + m.Flood + m.Wildfire + m.Drought, 0);
    expect(total).toBeGreaterThan(0);
    expect(total).toBeLessThanOrEqual(mockData.length * 2);
  });
});

describe("getRegionBreakdown", () => {
  it("groups by region", () => {
    const result = getRegionBreakdown(mockData);
    expect(Object.keys(result).length).toBeGreaterThan(1);
    const total = Object.values(result).reduce((s, r) => s + r.total, 0);
    expect(total).toBe(mockData.length);
  });
});

describe("getEnvStats", () => {
  it("returns correct averages", () => {
    const result = getEnvStats(mockData);
    expect(parseFloat(result.avgNdvi)).toBeGreaterThan(0);
    expect(result.avgMoisture).toBeGreaterThan(0);
    expect(result.avgWaterStress).toBeGreaterThan(0);
  });

  it("returns zeros for empty data", () => {
    const result = getEnvStats([]);
    expect(result.avgNdvi).toBe("0");
    expect(result.avgMoisture).toBe(0);
    expect(result.avgWaterStress).toBe(0);
  });
});
