import { describe, it, expect } from "vitest";
import {
  haversineDistance,
  calculateWaypoints,
  estimateFlightTime,
  estimateFuelConsumption,
  planMission,
  findNearestHub,
  type Coordinate,
} from "@/services/pathPlanningService";

describe("haversineDistance", () => {
  it("returns zero for same coordinates", () => {
    expect(haversineDistance({ lat: 0, lng: 0 }, { lat: 0, lng: 0 })).toBe(0);
  });

  it("is symmetric", () => {
    const a: Coordinate = { lat: 0, lng: 0 };
    const b: Coordinate = { lat: 51.5, lng: -0.1 };
    expect(haversineDistance(a, b)).toBeCloseTo(haversineDistance(b, a));
  });

  it("approximates known distance (Nairobi to Johannesburg ~2900km)", () => {
    const nairobi: Coordinate = { lat: -1.29, lng: 36.82 };
    const johannesburg: Coordinate = { lat: -26.20, lng: 28.05 };
    const dist = haversineDistance(nairobi, johannesburg);
    expect(dist).toBeGreaterThan(2800);
    expect(dist).toBeLessThan(3000);
  });

  it("approximates equatorial circumference / 4", () => {
    const a: Coordinate = { lat: 0, lng: 0 };
    const b: Coordinate = { lat: 0, lng: 90 };
    const dist = haversineDistance(a, b);
    expect(dist).toBeGreaterThan(10000);
    expect(dist).toBeLessThan(100000);
  });
});

describe("calculateWaypoints", () => {
  it("direct path when distance is short", () => {
    const start: Coordinate = { lat: 0, lng: 0 };
    const end: Coordinate = { lat: 0.1, lng: 0.1 };
    const wp = calculateWaypoints(start, end, 100);
    expect(wp).toHaveLength(2);
    expect(wp[0]).toEqual(start);
    expect(wp[1]).toEqual(end);
  });

  it("multi-segment path for long distances", () => {
    const start: Coordinate = { lat: -1.29, lng: 36.82 }; // Nairobi
    const end: Coordinate = { lat: -26.20, lng: 28.05 }; // Johannesburg
    const wp = calculateWaypoints(start, end, 100);
    expect(wp.length).toBeGreaterThan(2);
    expect(wp[0]).toEqual(start);
    expect(wp[wp.length - 1]).toEqual(end);
  });

  it("segments are roughly equal distance", () => {
    const start: Coordinate = { lat: 0, lng: 0 };
    const end: Coordinate = { lat: 10, lng: 10 };
    const wp = calculateWaypoints(start, end, 500);
    for (let i = 1; i < wp.length; i++) {
      const seg = haversineDistance(wp[i - 1], wp[i]);
      expect(seg).toBeLessThanOrEqual(500 + 1); // small tolerance
    }
  });
});

describe("estimateFlightTime", () => {
  it("calculates correct time for standard speed", () => {
    expect(estimateFlightTime(60, 60)).toBe(60); // 60km at 60km/h = 60min
  });

  it("handles different speeds", () => {
    expect(estimateFlightTime(120, 60)).toBe(120);
    expect(estimateFlightTime(60, 120)).toBe(30);
  });

  it("handles zero distance", () => {
    expect(estimateFlightTime(0)).toBe(0);
  });
});

describe("estimateFuelConsumption", () => {
  it("calculates percentage correctly", () => {
    expect(estimateFuelConsumption(250, 500)).toBe(50);
  });

  it("caps at 100%", () => {
    expect(estimateFuelConsumption(600, 500)).toBe(100);
    expect(estimateFuelConsumption(1000, 500)).toBe(100);
  });

  it("handles zero distance", () => {
    expect(estimateFuelConsumption(0)).toBe(0);
  });
});

describe("planMission", () => {
  it("returns valid mission plan", () => {
    const disaster: Coordinate = { lat: 0, lng: 30 };
    const plan = planMission(disaster);
    expect(plan.hub).toBeDefined();
    expect(plan.disaster).toEqual(disaster);
    expect(plan.waypoints.length).toBeGreaterThanOrEqual(2);
    expect(plan.totalDistanceKm).toBeGreaterThan(0);
    expect(plan.estimatedFlightTimeMin).toBeGreaterThan(0);
    expect(plan.fuelConsumptionPercent).toBeGreaterThanOrEqual(0);
    expect(plan.fuelConsumptionPercent).toBeLessThanOrEqual(100);
    expect(plan.optimalAltitudeM).toBeOneOf([100, 300, 500]);
  });

  it("assigns nearest hub", () => {
    const disaster: Coordinate = { lat: -1, lng: 37 }; // Near Nairobi
    const plan = planMission(disaster);
    expect(plan.hub.name).toBe("Nairobi Hub");
  });
});

describe("findNearestHub", () => {
  it("finds Nairobi for East Africa", () => {
    expect(findNearestHub({ lat: -1, lng: 37 }).name).toBe("Nairobi Hub");
  });

  it("finds Accra for West Africa", () => {
    expect(findNearestHub({ lat: 5, lng: -1 }).name).toBe("Accra Hub");
  });
});
