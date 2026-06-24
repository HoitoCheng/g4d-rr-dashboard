import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  fetchAfricaGeoData,
  getAfricaGeoSourceSummary,
  africaMockData,
} from "@/services/africaGeoService";

describe("africaGeoService", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("fetchAfricaGeoData", () => {
    it("returns mock data when APIs are unavailable", async () => {
      vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Network error"));

      const events = await fetchAfricaGeoData();
      expect(events.length).toBeGreaterThan(0);
      expect(events.length).toBeLessThanOrEqual(50);
      expect(events[0]).toHaveProperty("id");
      expect(events[0]).toHaveProperty("lat");
      expect(events[0]).toHaveProperty("lng");
      expect(events[0]).toHaveProperty("type");
      expect(events[0]).toHaveProperty("source");
    });

    it("returns sorted events (most recent first)", async () => {
      vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));

      const events = await fetchAfricaGeoData();
      for (let i = 1; i < events.length; i++) {
        expect(events[i].daysAgo).toBeGreaterThanOrEqual(events[i - 1].daysAgo);
      }
    });

    it("falls through to mock data when HDX returns few results", async () => {
      vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
        ok: true,
        json: async () => ({ result: { results: [] } }),
      } as Response);

      const events = await fetchAfricaGeoData();
      expect(events.length).toBeGreaterThan(5);
    });
  });

  describe("africaMockData", () => {
    it("has valid coordinates for all entries", () => {
      for (const event of africaMockData) {
        expect(event.lat).toBeGreaterThanOrEqual(-40);
        expect(event.lat).toBeLessThanOrEqual(40);
        expect(event.lng).toBeGreaterThanOrEqual(-20);
        expect(event.lng).toBeLessThanOrEqual(55);
      }
    });

    it("has valid event types", () => {
      const validTypes = ["Flood", "Wildfire", "Drought", "Storm", "Displacement", "FoodInsecurity"];
      for (const event of africaMockData) {
        expect(validTypes).toContain(event.type);
      }
    });

    it("has valid risk levels", () => {
      for (const event of africaMockData) {
        expect(["High", "Medium", "Low"]).toContain(event.riskLevel);
      }
    });

    it("has valid sources", () => {
      const validSources = ["HDX", "AfricaGeoPortal", "ARC", "WFP", "OCHA"];
      for (const event of africaMockData) {
        expect(validSources).toContain(event.source);
      }
    });
  });

  describe("getAfricaGeoSourceSummary", () => {
    it("returns correct counts and unique sources", () => {
      const summary = getAfricaGeoSourceSummary(africaMockData);
      expect(summary.total).toBe(africaMockData.length);
      expect(summary.sources.length).toBeGreaterThan(0);
      expect(summary.countries.length).toBeGreaterThan(0);
      // countries should be sorted
      const sorted = [...summary.countries].sort();
      expect(summary.countries).toEqual(sorted);
    });

    it("handles empty array", () => {
      const summary = getAfricaGeoSourceSummary([]);
      expect(summary.total).toBe(0);
      expect(summary.sources).toEqual([]);
      expect(summary.countries).toEqual([]);
    });
  });
});
