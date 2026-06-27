import { describe, it, expect } from "vitest";
import { inferRiskLevel, getEcoBaseline } from "@/services/eonetService";

type InferInput = Parameters<typeof inferRiskLevel>[0];

describe("inferRiskLevel", () => {
  it("returns Low for closed events", () => {
    const event: InferInput = {
      status: "closed",
      categories: [{ id: "wildfires" }],
    };
    expect(inferRiskLevel(event)).toBe("Low");
  });

  it("returns High for active wildfires", () => {
    const event: InferInput = {
      categories: [{ id: "wildfires" }],
      geometry: [{ date: new Date().toISOString() }],
    };
    expect(inferRiskLevel(event)).toBe("High");
  });

  it("returns Medium for inactive wildfires", () => {
    const event: InferInput = {
      categories: [{ id: "wildfires" }],
      geometry: [{ date: new Date(Date.now() - 86400000 * 30).toISOString() }],
    };
    expect(inferRiskLevel(event)).toBe("Medium");
  });

  it("returns Medium for active drought", () => {
    const event: InferInput = {
      categories: [{ id: "drought" }],
      geometry: [{ date: new Date().toISOString() }],
    };
    expect(inferRiskLevel(event)).toBe("Medium");
  });

  it("returns Low for inactive drought", () => {
    const event: InferInput = {
      categories: [{ id: "drought" }],
      geometry: [{ date: new Date(Date.now() - 86400000 * 30).toISOString() }],
    };
    expect(inferRiskLevel(event)).toBe("Low");
  });
});

describe("getEcoBaseline", () => {
  it("returns Sahara values for North Africa", () => {
    const result = getEcoBaseline(25, 10);
    expect(result.label).toBe("Sahara Desert");
    expect(result.ndvi).toBeLessThan(0.1);
    expect(result.soilMoisture).toBeLessThan(15);
    expect(result.waterStress).toBeGreaterThan(85);
  });

  it("returns Sahel values for semi-arid transition", () => {
    const result = getEcoBaseline(15, 10);
    expect(result.label).toBe("Sahel");
    expect(result.ndvi).toBeGreaterThan(0.15);
    expect(result.ndvi).toBeLessThan(0.3);
  });

  it("returns Congo Basin values for tropical rainforest", () => {
    const result = getEcoBaseline(-2, 20);
    expect(result.label).toBe("Congo Basin");
    expect(result.ndvi).toBeGreaterThan(0.55);
    expect(result.soilMoisture).toBeGreaterThan(60);
    expect(result.waterStress).toBeLessThan(40);
  });

  it("returns East African savanna values", () => {
    const result = getEcoBaseline(-2, 36); // Nairobi
    expect(result.label).toBe("East Africa");
    expect(result.ndvi).toBeGreaterThan(0.25);
    expect(result.ndvi).toBeLessThan(0.45);
  });

  it("returns Southern Africa values", () => {
    const result = getEcoBaseline(-30, 25); // Johannesburg
    expect(result.label).toBe("Southern Tip");
    expect(result.ndvi).toBeGreaterThan(0.2);
    expect(result.ndvi).toBeLessThan(0.35);
  });
});
