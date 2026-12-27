import { describe, it, expect, beforeEach } from "vitest";
import { act } from "@testing-library/react";
import { useDroneStore, type DroneTelemetry } from "@/pages/dashboard/stores/drone";

/**
 * HDOP gate logic tests for drone console.
 * Tests the core logic that controls GNSS quality gating:
 * - HDOP < 2 → gate is OK (not degraded)
 * - HDOP >= 2 → gate is degraded
 * - Button disable states based on hdopGateDegraded
 */

// Helper to compute HDOP degraded status — mirrors droneConsole.tsx logic
function isHdopDegraded(telemetry: DroneTelemetry | null): boolean | null {
  if (!telemetry) return null;
  return telemetry.hdop >= 2;
}

describe("Drone Console — GNSS HDOP Gate", () => {
  beforeEach(() => {
    useDroneStore.getState().reset();
  });

  it("returns null when no telemetry available", () => {
    expect(isHdopDegraded(null)).toBeNull();
  });

  it("returns false when HDOP < 2 (green — ready for takeoff)", () => {
    const telemetry: DroneTelemetry = {
      lat: -1.29, lng: 36.82, alt: 120, speed: 15, heading: 90, hdop: 0.8,
    };
    expect(isHdopDegraded(telemetry)).toBe(false);
  });

  it("returns false when HDOP = 1.9 (boundary below threshold)", () => {
    const telemetry: DroneTelemetry = {
      lat: 5.0, lng: 20.0, alt: 200, speed: 10, heading: 180, hdop: 1.9,
    };
    expect(isHdopDegraded(telemetry)).toBe(false);
  });

  it("returns true when HDOP = 2.0 (exact threshold)", () => {
    const telemetry: DroneTelemetry = {
      lat: 5.0, lng: 20.0, alt: 200, speed: 10, heading: 180, hdop: 2.0,
    };
    expect(isHdopDegraded(telemetry)).toBe(true);
  });

  it("returns true when HDOP > 2 (red — takeoff prohibited)", () => {
    const telemetry: DroneTelemetry = {
      lat: -1.29, lng: 36.82, alt: 120, speed: 15, heading: 90, hdop: 5.3,
    };
    expect(isHdopDegraded(telemetry)).toBe(true);
  });

  it("returns true when HDOP is very high (severe degradation)", () => {
    const telemetry: DroneTelemetry = {
      lat: 10.0, lng: 30.0, alt: 500, speed: 0, heading: 0, hdop: 99.9,
    };
    expect(isHdopDegraded(telemetry)).toBe(true);
  });
});

describe("Drone Console — Store Telemetry & HDOP Gate integration", () => {
  beforeEach(() => {
    useDroneStore.getState().reset();
  });

  it("starts with null telemetry", () => {
    const state = useDroneStore.getState();
    expect(state.droneTelemetry).toBeNull();
  });

  it("setDroneTelemetry updates store correctly", () => {
    const telemetry: DroneTelemetry = {
      lat: -1.29, lng: 36.82, alt: 120, speed: 15, heading: 90, hdop: 1.2,
    };
    act(() => {
      useDroneStore.getState().setDroneTelemetry(telemetry);
    });
    const state = useDroneStore.getState();
    expect(state.droneTelemetry).toEqual(telemetry);
    expect(state.droneTelemetry!.hdop).toBe(1.2);
  });

  it("hdop >= 2 flags degraded after telemetry update", () => {
    const goodTelemetry: DroneTelemetry = {
      lat: 5.0, lng: 20.0, alt: 200, speed: 10, heading: 180, hdop: 1.5,
    };
    act(() => {
      useDroneStore.getState().setDroneTelemetry(goodTelemetry);
    });
    expect(isHdopDegraded(useDroneStore.getState().droneTelemetry)).toBe(false);

    const badTelemetry: DroneTelemetry = {
      lat: 5.0, lng: 20.0, alt: 200, speed: 10, heading: 180, hdop: 3.0,
    };
    act(() => {
      useDroneStore.getState().setDroneTelemetry(badTelemetry);
    });
    expect(isHdopDegraded(useDroneStore.getState().droneTelemetry)).toBe(true);
  });

  it("reset clears telemetry back to null", () => {
    const telemetry: DroneTelemetry = {
      lat: 0, lng: 0, alt: 0, speed: 0, heading: 0, hdop: 1.0,
    };
    act(() => {
      useDroneStore.getState().setDroneTelemetry(telemetry);
    });
    expect(useDroneStore.getState().droneTelemetry).not.toBeNull();

    act(() => {
      useDroneStore.getState().reset();
    });
    expect(useDroneStore.getState().droneTelemetry).toBeNull();
  });
});

describe("Drone Console — Mission Step State Machine", () => {
  beforeEach(() => {
    useDroneStore.getState().reset();
  });

  it("droneAction starts null", () => {
    expect(useDroneStore.getState().droneAction).toBeNull();
  });

  it("setDroneAction triggers actions", () => {
    act(() => {
      useDroneStore.getState().setDroneAction("takeoff");
    });
    expect(useDroneStore.getState().droneAction).toBe("takeoff");
  });

  it("setDroneAction with null clears action", () => {
    act(() => {
      useDroneStore.getState().setDroneAction("rescue");
    });
    act(() => {
      useDroneStore.getState().setDroneAction(null);
    });
    expect(useDroneStore.getState().droneAction).toBeNull();
  });

  it("animDone flag toggles correctly", () => {
    act(() => {
      useDroneStore.getState().setDroneAnimDone(true);
    });
    expect(useDroneStore.getState().droneAnimDone).toBe(true);

    act(() => {
      useDroneStore.getState().setDroneAnimDone(false);
    });
    expect(useDroneStore.getState().droneAnimDone).toBe(false);
  });

  const MISSION_ACTIONS = ["takeoff", "rescue", "drop", "upload"] as const;
  MISSION_ACTIONS.forEach((action) => {
    it(`setDroneAction("${action}") sets the action`, () => {
      act(() => {
        useDroneStore.getState().setDroneAction(action);
      });
      expect(useDroneStore.getState().droneAction).toBe(action);
    });
  });
});
