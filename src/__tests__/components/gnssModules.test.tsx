import { describe, it, expect, beforeEach, vi } from "vitest";
import { render } from "@testing-library/react";
import React from "react";

// ── Mock i18next ──
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const map: Record<string, string> = {
        "gnss.satelliteData": "GNSS Satellite Data",
        "gnss.constellationStats": "Constellation Stats",
        "gnss.signalStrength": "Signal Strength",
        "gnss.positioningQuality": "Positioning Quality",
        "gnss.satelliteList": "Satellite List",
        "gnss.polarSkyplot": "Polar Skyplot",
        "gnss.fetching": "Fetching satellite data...",
      };
      return map[key] || key;
    },
    i18n: { language: "en" },
  }),
}));
vi.mock("@/pages/dashboard/panel/emojiAnimations", () => {
  const mk = (name: string) => {
    const C = ({ children }: { children: React.ReactNode }) =>
      React.createElement("span", { "data-testid": name }, children);
    C.displayName = name;
    return C;
  };
  return { PulseEmoji: mk("PulseEmoji"), SpinEmoji: mk("SpinEmoji"), FlickerEmoji: mk("FlickerEmoji") };
});

// ── Mock canvas context ──
const originalGetContext = HTMLCanvasElement.prototype.getContext;
const originalGetBoundingClientRect = HTMLCanvasElement.prototype.getBoundingClientRect;
let canvasContext: {
  scale: ReturnType<typeof vi.fn>;
  clearRect: ReturnType<typeof vi.fn>;
  beginPath: ReturnType<typeof vi.fn>;
  arc: ReturnType<typeof vi.fn>;
  fill: ReturnType<typeof vi.fn>;
  stroke: ReturnType<typeof vi.fn>;
  fillText: ReturnType<typeof vi.fn>;
  fillStyle: string;
  strokeStyle: string;
  lineWidth: number;
  font: string;
  textAlign: string;
};

function makeCanvasContext() {
  return {
    scale: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillText: vi.fn(),
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 0,
    font: "",
    textAlign: "",
  };
}

beforeAll(() => {
  HTMLCanvasElement.prototype.getContext = vi.fn(() => canvasContext) as unknown as typeof originalGetContext;
});
afterAll(() => {
  HTMLCanvasElement.prototype.getContext = originalGetContext;
  HTMLCanvasElement.prototype.getBoundingClientRect = originalGetBoundingClientRect;
});

// ── Mutable store state ──
interface GnssSat {
  id: string; name: string; constellation: string;
  elevation: number; azimuth: number; visible: boolean; signalStrength: number;
}
interface GnssStat {
  satellites: GnssSat[];
  gdop: number; pdop: number; hdop: number;
  visibleCount: number; totalCount: number;
  fixType: string; fixQuality: number; timestamp: string;
}

let storeState: { gnssStatus: GnssStat | null } = { gnssStatus: null };

vi.mock("@/pages/dashboard/stores/disaster", () => ({
  useDisasterStore: (selector?: (s: typeof storeState) => unknown) => {
    if (selector) return selector(storeState);
    return storeState;
  },
}));

import GnssModules from "@/pages/dashboard/panel/gnssModules";

function makeStatus(overrides: Partial<GnssStat> = {}): GnssStat {
  const sats: GnssSat[] = [];
  const consts = ["Galileo", "GPS", "BeiDou"];
  for (let i = 0; i < 24; i++) {
    const con = consts[i % 3];
    const visible = i < 20;
    sats.push({
      id: `${con.substring(0, 2)}${String(i + 1).padStart(2, "0")}`,
      name: `${con}-${String(i + 1).padStart(2, "0")}`,
      constellation: con,
      elevation: 10 + (i % 7) * 10,
      azimuth: (i * 15) % 360,
      visible,
      signalStrength: visible ? 35 + (i % 15) : 0,
    });
  }
  return {
    satellites: sats,
    gdop: 1.5, pdop: 1.2, hdop: 0.9,
    visibleCount: 20, totalCount: 24,
    fixType: "RTK", fixQuality: 5,
    timestamp: new Date().toISOString(),
    ...overrides,
  };
}

describe("GnssModules — Rendering", () => {
  beforeEach(() => {
    storeState = { gnssStatus: null };
    canvasContext = makeCanvasContext();
    HTMLCanvasElement.prototype.getBoundingClientRect = vi.fn(() => ({
      x: 0,
      y: 0,
      width: 240,
      height: 180,
      top: 0,
      right: 240,
      bottom: 180,
      left: 0,
      toJSON: () => ({}),
    })) as unknown as typeof originalGetBoundingClientRect;
  });

  it("shows fetching message when gnssStatus is null", () => {
    const { container } = render(<GnssModules />);
    expect(container.textContent).toContain("Fetching satellite data");
  });

  it("renders GNSS satellite status grid when status is available", () => {
    storeState.gnssStatus = makeStatus();
    const { container } = render(<GnssModules />);
    expect(container.textContent).toContain("GNSS Satellite Data");
    expect(container.textContent).toContain("Constellation Stats");
    expect(container.textContent).toContain("Galileo");
    expect(container.textContent).toContain("GPS");
    expect(container.textContent).toContain("BeiDou");
  });

  it("displays satellite visible/total counts", () => {
    storeState.gnssStatus = makeStatus({ visibleCount: 18, totalCount: 24 });
    const { container } = render(<GnssModules />);
    expect(container.textContent).toContain("18/24");
  });

  it("displays HDOP value", () => {
    storeState.gnssStatus = makeStatus({ hdop: 1.3 });
    const { container } = render(<GnssModules />);
    expect(container.textContent).toContain("1.3");
  });

  it("renders DOP quality section with gdop/pdop/hdop values", () => {
    storeState.gnssStatus = makeStatus({ gdop: 2.1, pdop: 1.7, hdop: 1.2 });
    const { container } = render(<GnssModules />);
    expect(container.textContent).toContain("Positioning Quality");
    expect(container.textContent).toContain("2.1");
    expect(container.textContent).toContain("1.7");
    expect(container.textContent).toContain("1.2");
  });

  it("shows fix type", () => {
    storeState.gnssStatus = makeStatus({ fixType: "RTK", fixQuality: 5 });
    const { container } = render(<GnssModules />);
    expect(container.textContent).toContain("RTK");
  });

  it("renders canvas skyplot element", () => {
    storeState.gnssStatus = makeStatus();
    const { container } = render(<GnssModules />);
    const canvas = container.querySelector("canvas");
    expect(canvas).toBeTruthy();
  });

  it("renders Polar Skyplot card title", () => {
    storeState.gnssStatus = makeStatus();
    const { container } = render(<GnssModules />);
    expect(container.textContent).toContain("Polar Skyplot");
  });

  it("renders satellite list with names", () => {
    storeState.gnssStatus = makeStatus();
    const { container } = render(<GnssModules />);
    expect(container.textContent).toContain("Satellite List");
    // Should contain some satellite names
    expect(container.textContent).toContain("Galileo");
    expect(container.textContent).toContain("GPS");
    expect(container.textContent).toContain("BeiDou");
  });

  it("renders signal strength section", () => {
    storeState.gnssStatus = makeStatus();
    const { container } = render(<GnssModules />);
    expect(container.textContent).toContain("Signal Strength");
  });

  it("renders visible/masked legend in skyplot", () => {
    storeState.gnssStatus = makeStatus();
    const { container } = render(<GnssModules />);
    expect(container.textContent).toContain("Visible");
    expect(container.textContent).toContain("Masked");
  });

  it("does not draw skyplot arcs when canvas is too small", () => {
    HTMLCanvasElement.prototype.getBoundingClientRect = vi.fn(() => ({
      x: 0,
      y: 0,
      width: 8,
      height: 8,
      top: 0,
      right: 8,
      bottom: 8,
      left: 0,
      toJSON: () => ({}),
    })) as unknown as typeof originalGetBoundingClientRect;
    storeState.gnssStatus = makeStatus();

    render(<GnssModules />);

    expect(canvasContext.clearRect).toHaveBeenCalled();
    expect(canvasContext.arc).not.toHaveBeenCalled();
  });
});
