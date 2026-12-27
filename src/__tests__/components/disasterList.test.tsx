import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { act } from "react";

// ── Mock i18n ──
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) => {
      const map: Record<string, string> = {
        "disasterList.title": "Disaster List",
        "common.loadingData": "Loading...",
      };
      if (map[key]) return map[key];
      if (key === "disasterList.activeCount") return `Active: ${opts?.count ?? 0}`;
      if (key === "disasterList.daysAgo") return `${opts?.days ?? "?"}d ago`;
      if (key === "disasterList.citizenReports") return `Citizen (${opts?.count ?? 0})`;
      if (key === "disasterList.eonetEvents") return `EONET (${opts?.count ?? 0})`;
      if (key === "disasterList.citizen") return "Citizen";
      if (key.startsWith("report.types.")) return key.replace("report.types.", "");
      if (key.startsWith("disasterList.status.")) {
        return key.replace("disasterList.status.", "");
      }
      return key;
    },
  }),
}));

// ── Mock emoji animations ──
vi.mock("@/pages/dashboard/panel/emojiAnimations", () => {
  const mk = (name: string) => {
    const C = ({ children }: { children: React.ReactNode }) =>
      React.createElement("span", { "data-testid": name }, children);
    C.displayName = name;
    return C;
  };
  return { PulseEmoji: mk("PulseEmoji"), SpinEmoji: mk("SpinEmoji"), FlickerEmoji: mk("FlickerEmoji") };
});

// ── Mock Skeleton ──
vi.mock("@/pages/dashboard/components/Skeleton", () => ({
  SkeletonList: ({ rows }: { rows?: number }) =>
    React.createElement("div", { "data-testid": "skeleton-list" }, `SkeletonList rows=${rows ?? 8}`),
}));

// ── Mutable store state ──
let storeState: Record<string, unknown> = {
  selectedDisasterId: null,
  events: [],
  citizenReports: [],
  eventsLoading: false,
};

vi.mock("@/pages/dashboard/stores/disaster", () => ({
  useDisasterStore: Object.assign(
    (selector?: (s: typeof storeState) => unknown) => {
      if (selector) return selector(storeState);
      return storeState;
    },
    { setState: vi.fn() }
  ),
}));

import DisasterList from "@/pages/dashboard/panel/disasterList";

describe("DisasterList — Rendering", () => {
  beforeEach(() => {
    storeState = {
      selectedDisasterId: null,
      events: [],
      citizenReports: [],
      eventsLoading: false,
    };
  });

  it("renders header title", () => {
    const { container } = render(<DisasterList />);
    expect(container.textContent).toContain("Disaster List");
  });

  it("shows SkeletonList when eventsLoading is true", () => {
    storeState.eventsLoading = true;
    render(<DisasterList />);
    expect(screen.getByTestId("skeleton-list")).toBeTruthy();
  });

  it("renders empty state with zero active count", () => {
    const { container } = render(<DisasterList />);
    expect(container.textContent).toContain("Active: 0");
  });

  it("renders EONET events with type, location, and risk badges", () => {
    storeState.events = [
      { id: "e1", type: "Flood", riskLevel: "High", location: "Nairobi", daysAgo: 2 },
      { id: "e2", type: "Wildfire", riskLevel: "Medium", location: "Cape Town", daysAgo: 5 },
    ];
    const { container } = render(<DisasterList />);
    expect(container.textContent).toContain("EONET (2)");
    expect(container.textContent).toContain("Flood");
    expect(container.textContent).toContain("Nairobi");
    expect(container.textContent).toContain("High");
  });

  it("renders citizen reports (non-resolved only)", () => {
    storeState.citizenReports = [
      {
        id: "cr-1", type: "Flood", status: "pending",
        description: "Water rising near bridge", createdAt: new Date().toISOString(),
      },
      {
        id: "cr-2", type: "Wildfire", status: "resolved",
        description: "Fire contained", createdAt: new Date().toISOString(),
      },
    ];
    const { container } = render(<DisasterList />);
    expect(container.textContent).toContain("Citizen (1)");
    expect(container.textContent).toContain("pending");
    expect(container.textContent).toContain("Water rising near bridge");
    expect(container.textContent).not.toContain("Fire contained");
  });

  it("renders risk badges for all levels", () => {
    storeState.events = [
      { id: "e1", type: "Flood", riskLevel: "High", location: "A", daysAgo: 1 },
      { id: "e2", type: "Wildfire", riskLevel: "Medium", location: "B", daysAgo: 1 },
      { id: "e3", type: "Drought", riskLevel: "Low", location: "C", daysAgo: 1 },
    ];
    const { container } = render(<DisasterList />);
    expect(container.textContent).toContain("High");
    expect(container.textContent).toContain("Medium");
    expect(container.textContent).toContain("Low");
  });

  it("clicking an event item does not crash", async () => {
    storeState.events = [
      { id: "ev-x", type: "Storm", riskLevel: "High", location: "Mombasa", daysAgo: 1 },
    ];
    render(<DisasterList />);
    const eventRow = screen.getByText("Storm");
    expect(eventRow).toBeTruthy();
    await act(async () => { fireEvent.click(eventRow); });
  });

  it("renders mixed EONET + citizen active count", () => {
    storeState.events = [
      { id: "e1", type: "Flood", riskLevel: "High", location: "A", daysAgo: 1 },
    ];
    storeState.citizenReports = [
      {
        id: "cr-1", type: "Storm", status: "pending",
        description: "Winds", createdAt: new Date().toISOString(),
      },
    ];
    const { container } = render(<DisasterList />);
    expect(container.textContent).toContain("Active: 2");
    expect(container.textContent).toContain("Citizen (1)");
    expect(container.textContent).toContain("EONET (1)");
  });
});
