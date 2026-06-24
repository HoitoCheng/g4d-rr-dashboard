import { describe, it, expect } from "vitest";

/**
 * ReportForm validation logic tests.
 * Tests the core validation rules extracted from reportForm.tsx:
 * - valid: type must be set, lat/lng non-empty, description non-empty
 * - coordsValid: lat/lng parseable, within Africa bounds (-40~40, -25~60)
 * - submit button disabled when !valid || !coordsValid
 */

type ReportType = "Flood" | "Wildfire" | "Drought" | "Storm" | "Other";

interface FormState {
  type: ReportType;
  lat: string;
  lng: string;
  description: string;
  name: string;
  contact: string;
}

function isValid(state: FormState): boolean {
  return !!(state.type && state.lat.trim() && state.lng.trim() && state.description.trim());
}

function areCoordsValid(state: FormState): boolean {
  const latNum = parseFloat(state.lat);
  const lngNum = parseFloat(state.lng);
  return !isNaN(latNum) && !isNaN(lngNum) && latNum >= -40 && latNum <= 40 && lngNum >= -25 && lngNum <= 60;
}

function isSubmitDisabled(state: FormState): boolean {
  return !isValid(state) || !areCoordsValid(state);
}

describe("ReportForm — Validation Logic", () => {
  const baseValid: FormState = {
    type: "Flood",
    lat: "-1.2921",
    lng: "36.8219",
    description: "Heavy flooding in the area",
    name: "",
    contact: "",
  };

  describe("isValid (required fields)", () => {
    it("returns true when type, lat, lng, description are all filled", () => {
      expect(isValid(baseValid)).toBe(true);
    });

    it("returns false when lat is empty", () => {
      expect(isValid({ ...baseValid, lat: "" })).toBe(false);
    });

    it("returns false when lat is whitespace only", () => {
      expect(isValid({ ...baseValid, lat: "   " })).toBe(false);
    });

    it("returns false when lng is empty", () => {
      expect(isValid({ ...baseValid, lng: "" })).toBe(false);
    });

    it("returns false when description is empty", () => {
      expect(isValid({ ...baseValid, description: "" })).toBe(false);
    });

    it("returns false when description is whitespace only", () => {
      expect(isValid({ ...baseValid, description: "   " })).toBe(false);
    });

    it("returns true even when optional name and contact are empty", () => {
      expect(isValid({ ...baseValid, name: "", contact: "" })).toBe(true);
    });
  });

  describe("areCoordsValid (coordinate bounds)", () => {
    it("returns true for valid Nairobi coordinates", () => {
      expect(areCoordsValid({ ...baseValid, lat: "-1.2921", lng: "36.8219" })).toBe(true);
    });

    it("returns true for northern Africa boundary", () => {
      expect(areCoordsValid({ ...baseValid, lat: "36.0", lng: "10.0" })).toBe(true);
    });

    it("returns true for southern Africa boundary", () => {
      expect(areCoordsValid({ ...baseValid, lat: "-34.0", lng: "25.0" })).toBe(true);
    });

    it("returns false when lat exceeds upper bound (40)", () => {
      expect(areCoordsValid({ ...baseValid, lat: "45.0", lng: "20.0" })).toBe(false);
    });

    it("returns false when lat below lower bound (-40)", () => {
      expect(areCoordsValid({ ...baseValid, lat: "-45.0", lng: "20.0" })).toBe(false);
    });

    it("returns false when lng exceeds upper bound (60)", () => {
      expect(areCoordsValid({ ...baseValid, lat: "0.0", lng: "65.0" })).toBe(false);
    });

    it("returns false when lng below lower bound (-25)", () => {
      expect(areCoordsValid({ ...baseValid, lat: "0.0", lng: "-30.0" })).toBe(false);
    });

    it("returns true for exact boundary values", () => {
      expect(areCoordsValid({ ...baseValid, lat: "40.0", lng: "60.0" })).toBe(true);
      expect(areCoordsValid({ ...baseValid, lat: "-40.0", lng: "-25.0" })).toBe(true);
    });

    it("returns false when lat is not a valid number", () => {
      expect(areCoordsValid({ ...baseValid, lat: "abc", lng: "36.8219" })).toBe(false);
    });

    it("returns false when lng is not a valid number", () => {
      expect(areCoordsValid({ ...baseValid, lat: "-1.2921", lng: "xyz" })).toBe(false);
    });

    it("returns false when both coordinates are invalid", () => {
      expect(areCoordsValid({ ...baseValid, lat: "--", lng: "" })).toBe(false);
    });
  });

  describe("isSubmitDisabled (combined gate)", () => {
    it("returns false when all fields valid and coords in bounds", () => {
      expect(isSubmitDisabled(baseValid)).toBe(false);
    });

    it("returns true when description is missing", () => {
      expect(isSubmitDisabled({ ...baseValid, description: "" })).toBe(true);
    });

    it("returns true when coordinates out of bounds", () => {
      expect(isSubmitDisabled({ ...baseValid, lat: "99", lng: "99" })).toBe(true);
    });

    it("returns true when lat is empty (both valid and coords fail)", () => {
      expect(isSubmitDisabled({ ...baseValid, lat: "" })).toBe(true);
    });
  });

  describe("All disaster types are supported", () => {
    const types: ReportType[] = ["Flood", "Wildfire", "Drought", "Storm", "Other"];
    types.forEach((t) => {
      it(`type "${t}" is accepted`, () => {
        expect(isValid({ ...baseValid, type: t })).toBe(true);
      });
    });
  });
});
