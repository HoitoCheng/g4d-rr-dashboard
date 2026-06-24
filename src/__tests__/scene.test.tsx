import { describe, it, expect, vi } from "vitest";

/**
 * 3D Scene component tests.
 *
 * Since React Three Fiber requires WebGL (not available in jsdom),
 * we test at the import/module resolution level:
 * 1. All map sub-components resolve without errors
 * 2. Scene exports a default function
 * 3. Leaflet Map component resolves
 */

// Mock Three.js / R3F modules before any imports
vi.mock("@react-three/fiber", () => ({
  Canvas: ({ children }: { children: React.ReactNode }) => children,
  useFrame: vi.fn(),
  useThree: vi.fn(() => ({
    camera: {},
    gl: {},
    scene: {},
    size: { width: 800, height: 600 },
  })),
  extend: vi.fn(),
}));

vi.mock("@react-three/drei", () => ({
  Html: ({ children }: { children: React.ReactNode }) => children,
  OrbitControls: () => null,
  PerspectiveCamera: () => null,
  Environment: () => null,
  Sky: () => null,
  Text: ({ children }: { children: React.ReactNode }) => children,
  Line: () => null,
  Sphere: () => null,
  Box: () => null,
  Plane: () => null,
  MeshDistortMaterial: () => null,
  useTexture: vi.fn(() => ({})),
  useGLTF: vi.fn(() => ({ scene: {} })),
}));

vi.mock("@react-three/postprocessing", () => ({
  EffectComposer: ({ children }: { children: React.ReactNode }) => children,
  Bloom: () => null,
  Noise: () => null,
  Vignette: () => null,
}));

describe("3D Scene Component — Structural Contract", () => {
  it("scene sub-components are importable", async () => {
    const cloudModule = await import("@/pages/Demo1/map/cloud");
    expect(cloudModule.default).toBeDefined();

    const baseModule = await import("@/pages/Demo1/map/base");
    expect(baseModule.default).toBeDefined();

    const bottomModule = await import("@/pages/Demo1/map/bottom");
    expect(bottomModule.default).toBeDefined();
  });

  it("all Demo1 map components resolve without import errors", async () => {
    const components = [
      { name: "cloud", module: () => import("@/pages/Demo1/map/cloud") },
      { name: "base", module: () => import("@/pages/Demo1/map/base") },
      { name: "bottom", module: () => import("@/pages/Demo1/map/bottom") },
      { name: "bar", module: () => import("@/pages/Demo1/map/bar") },
      { name: "city", module: () => import("@/pages/Demo1/map/city") },
      { name: "shape", module: () => import("@/pages/Demo1/map/shape") },
      { name: "label", module: () => import("@/pages/Demo1/map/label") },
      { name: "lights", module: () => import("@/pages/Demo1/map/lights") },
      { name: "heatmap", module: () => import("@/pages/Demo1/map/heatmap") },
      { name: "heatmapStub", module: () => import("@/pages/Demo1/map/heatmapStub"), namedExport: "HeatmapLayer" },
      { name: "tooltip", module: () => import("@/pages/Demo1/map/tooltip") },
      { name: "disasterMarkers", module: () => import("@/pages/Demo1/map/disasterMarkers") },
      { name: "droneSimulation", module: () => import("@/pages/Demo1/map/droneSimulation") },
      { name: "gnssSatelliteLayer", module: () => import("@/pages/Demo1/map/gnssSatelliteLayer") },
      { name: "citizenReportMarkers", module: () => import("@/pages/Demo1/map/citizenReportMarkers") },
      { name: "africaGeoMarkers", module: () => import("@/pages/Demo1/map/africaGeoMarkers") },
    ];

    for (const { name, module: loader, namedExport } of components) {
      const mod = await loader() as Record<string, unknown>;
      if (namedExport) {
        expect(mod[namedExport], `Component "${name}" should export "${namedExport}"`).toBeDefined();
      } else {
        expect(mod.default, `Component "${name}" should export a default`).toBeDefined();
      }
    }
  });

  it("Scene component exports a default function", async () => {
    const scene = await import("@/pages/Demo1/map/scene");
    expect(scene.default).toBeDefined();
    expect(typeof scene.default).toBe("function");
  });
});

describe("3D Map — Import resolution", () => {
  it("DroneSimulation resolves", async () => {
    const mod = await import("@/pages/Demo1/map/droneSimulation");
    expect(mod.default).toBeDefined();
    expect(typeof mod.default).toBe("function");
  });

  it("Leaflet Map component resolves", async () => {
    const mod = await import("@/pages/Demo1/map/index");
    expect(mod.default).toBeDefined();
    expect(typeof mod.default).toBe("function");
  });
});
