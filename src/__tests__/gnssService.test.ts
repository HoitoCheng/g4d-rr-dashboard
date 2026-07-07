import { describe, it, expect } from "vitest";
import { computeDOP, computeFixType, type GnssSatellite } from "@/services/gnssService";

function makeSat(opts: Partial<GnssSatellite> & { visible?: boolean }): GnssSatellite {
  return {
    id: "test",
    name: "TEST-1",
    constellation: "Galileo",
    elevation: 45,
    azimuth: 180,
    latitude: 0,
    longitude: 0,
    altitude: 20000,
    visible: true,
    signalStrength: 50,
    ...opts,
  };
}

describe("computeDOP", () => {
  it("returns 99.9 when less than 4 satellites", () => {
    for (let n = 0; n < 4; n++) {
      const sats = Array.from({ length: n }, () => makeSat({ visible: true }));
      const result = computeDOP(sats);
      expect(result.gdop).toBe(99.9);
      expect(result.pdop).toBe(99.9);
      expect(result.hdop).toBe(99.9);
    }
  });

  it("returns reasonable DOP with 4+ satellites", () => {
    const sats = Array.from({ length: 4 }, () => makeSat({ visible: true }));
    const result = computeDOP(sats);
    expect(result.gdop).toBeGreaterThan(0);
    expect(result.gdop).toBeLessThan(99.9);
    expect(result.pdop).toBeLessThanOrEqual(result.gdop);
    expect(result.hdop).toBeLessThanOrEqual(result.pdop);
  });

  it("GDOP decreases with more satellites", () => {
    const sats4 = Array.from({ length: 4 }, () => makeSat({ visible: true }));
    const sats20 = Array.from({ length: 20 }, () => makeSat({ visible: true }));
    const dop4 = computeDOP(sats4);
    const dop20 = computeDOP(sats20);
    expect(dop20.gdop).toBeLessThan(dop4.gdop);
  });

  it("elevated satellites improve DOP", () => {
    const flat = Array.from({ length: 10 }, () => makeSat({ visible: true, elevation: 1 }));
    const high = Array.from({ length: 10 }, () => makeSat({ visible: true, elevation: 80 }));
    expect(computeDOP(high).gdop).toBeLessThan(computeDOP(flat).gdop);
  });
});

describe("computeFixType", () => {
  it("returns No Fix for 0-2 visible satellites", () => {
    expect(computeFixType(0, 1)).toBe("No Fix");
    expect(computeFixType(1, 1)).toBe("No Fix");
    expect(computeFixType(2, 1)).toBe("No Fix");
  });

  it("returns 2D for 3 visible satellites", () => {
    expect(computeFixType(3, 1)).toBe("2D");
  });

  it("returns Full Fix for 4+ visible with high GDOP", () => {
    expect(computeFixType(4, 6)).toBe("Full Fix");
    expect(computeFixType(10, 10)).toBe("Full Fix");
  });

  it("returns Differential for GDOP 2-5", () => {
    expect(computeFixType(5, 3)).toBe("Differential");
  });

  it("returns RTK for GDOP < 2", () => {
    expect(computeFixType(10, 1.5)).toBe("RTK");
    expect(computeFixType(20, 0.8)).toBe("RTK");
  });
});
