import { describe, it, expect, beforeEach } from "vitest";
import { useMapLayersStore } from "@/pages/dashboard/stores/mapLayers";
import { useDashboardViewStore } from "@/pages/dashboard/stores/dashboardView";
import { useDroneStore } from "@/pages/dashboard/stores/drone";
import { useDisasterStore } from "@/pages/dashboard/stores/disaster";
import { useAfricaGeoStore } from "@/pages/dashboard/stores/africaGeo";

describe("Focused stores", () => {
  beforeEach(() => {
    useMapLayersStore.getState().reset();
    useDashboardViewStore.getState().reset();
    useDroneStore.getState().reset();
    useDisasterStore.getState().reset();
    useAfricaGeoStore.getState().reset();
    try { localStorage.removeItem("citizenReports"); } catch { /* localStorage not available in test env */ }
  });

  it("initialize with correct defaults", () => {
    const ml = useMapLayersStore.getState();
    expect(ml.mapPlayComplete).toBe(false);
    expect(ml.rotation).toBe(true);
    expect(ml.heat).toBe(true);

    const dv = useDashboardViewStore.getState();
    expect(dv.mode).toBe(true);
    expect(dv.weatherTemplate).toBe(0);

    const dr = useDroneStore.getState();
    expect(dr.drone).toBe(false);

    const ds = useDisasterStore.getState();
    expect(dv.projectIntro).toBe(false);
    expect(ds.events.length).toBeGreaterThan(0);
    expect(ds.eventsError).toBe("mock");
    expect(ds.eventsLoading).toBe(false);
    expect(ds.gnssStatus).toBeNull();
  });

  it("mapLayersStore toggles boolean values", () => {
    const getState = useMapLayersStore.getState;
    const before = getState().cloud;
    getState().toggle("cloud");
    expect(getState().cloud).toBe(!before);
    getState().toggle("cloud");
    expect(getState().cloud).toBe(before);
  });

  it("droneStore sets and clears action", () => {
    const getState = useDroneStore.getState;
    expect(getState().droneAction).toBeNull();
    getState().setDroneAction("patrol");
    expect(getState().droneAction).toBe("patrol");
    getState().setDroneAction(null);
    expect(getState().droneAction).toBeNull();
  });

  it("disasterStore submitCitizenReport adds a report", () => {
    const initialReports = useDisasterStore.getState().citizenReports;
    useDisasterStore.getState().submitCitizenReport({
      type: "Flood" as const,
      lat: -1.29,
      lng: 36.82,
      description: "Test report",
    });

    const s = useDisasterStore.getState();
    expect(s.citizenReports.length).toBe(initialReports.length + 1);
    const report = s.citizenReports[s.citizenReports.length - 1];
    expect(report.type).toBe("Flood");
    expect(report.status).toBe("pending");
    expect(report.upvotes).toBe(0);
    expect(report.source).toBe("citizen");
    expect(report.createdAt).toBeDefined();
    expect(report.id).toMatch(/^citizen-/);
  });

  it("reset restores initial state", () => {
    const ml = useMapLayersStore.getState();
    ml.toggle("cloud");
    ml.toggle("bar");
    ml.reset();
    expect(ml.cloud).toBe(false);
    expect(ml.bar).toBe(false);

    const dr = useDroneStore.getState();
    dr.setDroneAction("patrol");
    dr.reset();
    expect(dr.droneAction).toBeNull();
  });
});
