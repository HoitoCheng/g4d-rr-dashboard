import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { act } from "react";

// ── Mock i18n ──
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, _opts?: Record<string, unknown>) => {
      const map: Record<string, string> = {
        "report.title": "Submit Report",
        "report.subtitle": "Report a disaster in your area",
        "report.disasterType": "Disaster Type",
        "report.location": "Location",
        "report.latPlaceholder": "Latitude (e.g. -1.29)",
        "report.lngPlaceholder": "Longitude (e.g. 36.82)",
        "report.boundsWarning": "Coordinates out of Africa bounds (lat: -40~40, lng: -25~60)",
        "report.description": "Description",
        "report.descPlaceholder": "Describe what you observed...",
        "report.name": "Your Name (optional)",
        "report.namePlaceholder": "Enter your name",
        "report.contact": "Contact (optional)",
        "report.contactPlaceholder": "Phone or email",
        "report.cancel": "Cancel",
        "report.submit": "Submit Report",
        "report.types.Flood": "Flood",
        "report.types.Wildfire": "Wildfire",
        "report.types.Drought": "Drought",
        "report.types.Storm": "Storm",
        "report.types.Other": "Other",
      };
      return map[key] || key;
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

// ── Mutable store state ──
let storeState = {
  reportFormOpen: true,
  submitCitizenReport: vi.fn(),
};

vi.mock("@/pages/dashboard/stores/disaster", () => ({
  useDisasterStore: (selector?: (s: typeof storeState) => unknown) => {
    if (selector) return selector(storeState);
    return storeState;
  },
}));

import ReportForm from "@/pages/dashboard/panel/reportForm";

describe("ReportForm — Rendering", () => {
  beforeEach(() => {
    storeState = {
      reportFormOpen: true,
      submitCitizenReport: vi.fn(),
    };
  });

  it("renders all form fields: title, type, location, description", () => {
    const { container } = render(<ReportForm />);
    expect(container.textContent).toContain("Submit Report");
    expect(container.textContent).toContain("Disaster Type");
    expect(container.textContent).toContain("Location");
    expect(container.textContent).toContain("Description");
    expect(container.textContent).toContain("Your Name (optional)");
    expect(container.textContent).toContain("Contact (optional)");
  });

  it("renders all 5 disaster type buttons", () => {
    const { container } = render(<ReportForm />);
    expect(container.textContent).toContain("Flood");
    expect(container.textContent).toContain("Wildfire");
    expect(container.textContent).toContain("Drought");
    expect(container.textContent).toContain("Storm");
    expect(container.textContent).toContain("Other");
  });

  it("renders lat/lng input placeholders", () => {
    render(<ReportForm />);
    const latInput = screen.getByPlaceholderText("Latitude (e.g. -1.29)");
    const lngInput = screen.getByPlaceholderText("Longitude (e.g. 36.82)");
    expect(latInput).toBeTruthy();
    expect(lngInput).toBeTruthy();
  });

  it("renders Cancel and Submit buttons", () => {
    const { container } = render(<ReportForm />);
    expect(container.textContent).toContain("Cancel");
    expect(container.textContent).toContain("Submit Report");
  });

  it("submit button is disabled initially (empty form): click does not call submit", async () => {
    render(<ReportForm />);
    const submitBtn = screen.getByRole("button", { name: "Submit Report" });
    await act(async () => { fireEvent.click(submitBtn); });
    expect(storeState.submitCitizenReport).not.toHaveBeenCalled();
  });

  it("shows bounds warning when coordinates out of range", async () => {
    const { container } = render(<ReportForm />);
    const latInput = screen.getByPlaceholderText("Latitude (e.g. -1.29)");
    const lngInput = screen.getByPlaceholderText("Longitude (e.g. 36.82)");

    // Enter out-of-bounds coordinates
    await act(async () => {
      fireEvent.change(latInput, { target: { value: "99" } });
      fireEvent.change(lngInput, { target: { value: "99" } });
    });

    expect(container.textContent).toContain("Coordinates out of Africa bounds");
  });

  it("does not show bounds warning for valid coordinates", async () => {
    const { container } = render(<ReportForm />);
    const latInput = screen.getByPlaceholderText("Latitude (e.g. -1.29)");
    const lngInput = screen.getByPlaceholderText("Longitude (e.g. 36.82)");

    await act(async () => {
      fireEvent.change(latInput, { target: { value: "-1.29" } });
      fireEvent.change(lngInput, { target: { value: "36.82" } });
    });

    expect(container.textContent).not.toContain("Coordinates out of Africa bounds");
  });

  it("submit button becomes enabled when form is valid", async () => {
    render(<ReportForm />);
    const latInput = screen.getByPlaceholderText("Latitude (e.g. -1.29)");
    const lngInput = screen.getByPlaceholderText("Longitude (e.g. 36.82)");
    const descInput = screen.getByPlaceholderText("Describe what you observed...");
    const submitBtn = screen.getByRole("button", { name: "Submit Report" });

    // Click with empty form should NOT submit
    await act(async () => { fireEvent.click(submitBtn); });
    expect(storeState.submitCitizenReport).not.toHaveBeenCalled();

    await act(async () => {
      fireEvent.change(latInput, { target: { value: "-1.29" } });
      fireEvent.change(lngInput, { target: { value: "36.82" } });
      fireEvent.change(descInput, { target: { value: "Heavy flooding observed" } });
    });

    // Click with valid form SHOULD submit
    await act(async () => { fireEvent.click(submitBtn); });
    expect(storeState.submitCitizenReport).toHaveBeenCalledWith(
      expect.objectContaining({ description: "Heavy flooding observed" })
    );
  });

  it("submits with valid data", async () => {
    render(<ReportForm />);
    const latInput = screen.getByPlaceholderText("Latitude (e.g. -1.29)");
    const lngInput = screen.getByPlaceholderText("Longitude (e.g. 36.82)");
    const descInput = screen.getByPlaceholderText("Describe what you observed...");
    const submitBtn = screen.getByRole("button", { name: "Submit Report" });

    await act(async () => {
      fireEvent.change(latInput, { target: { value: "-1.29" } });
      fireEvent.change(lngInput, { target: { value: "36.82" } });
      fireEvent.change(descInput, { target: { value: "Heavy flooding observed" } });
    });

    await act(async () => {
      fireEvent.click(submitBtn);
    });

    expect(storeState.submitCitizenReport).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "Flood",
        lat: -1.29,
        lng: 36.82,
        description: "Heavy flooding observed",
      })
    );
  });

  it("switching disaster type updates selection", async () => {
    const { container } = render(<ReportForm />);

    const wildfireBtn = Array.from(container.querySelectorAll("button")).find(
      (btn) => btn.textContent?.includes("Wildfire")
    );
    expect(wildfireBtn).toBeTruthy();

    await act(async () => {
      fireEvent.click(wildfireBtn!);
    });

    // The Wildfire button should now have the active border style
    // We can verify this indirectly by submitting with Wildfire type
    const latInput = screen.getByPlaceholderText("Latitude (e.g. -1.29)");
    const lngInput = screen.getByPlaceholderText("Longitude (e.g. 36.82)");
    const descInput = screen.getByPlaceholderText("Describe what you observed...");
    const submitBtn = screen.getByRole("button", { name: "Submit Report" });

    await act(async () => {
      fireEvent.change(latInput, { target: { value: "5.0" } });
      fireEvent.change(lngInput, { target: { value: "20.0" } });
      fireEvent.change(descInput, { target: { value: "Wildfire spreading" } });
    });

    await act(async () => {
      fireEvent.click(submitBtn);
    });

    expect(storeState.submitCitizenReport).toHaveBeenCalledWith(
      expect.objectContaining({ type: "Wildfire" })
    );
  });

  it("submit button stays disabled with invalid coordinates even if other fields valid", async () => {
    render(<ReportForm />);
    const latInput = screen.getByPlaceholderText("Latitude (e.g. -1.29)");
    const lngInput = screen.getByPlaceholderText("Longitude (e.g. 36.82)");
    const descInput = screen.getByPlaceholderText("Describe what you observed...");
    const submitBtn = screen.getByRole("button", { name: "Submit Report" });

    await act(async () => {
      fireEvent.change(latInput, { target: { value: "999" } });
      fireEvent.change(lngInput, { target: { value: "999" } });
      fireEvent.change(descInput, { target: { value: "Test description" } });
    });

    await act(async () => { fireEvent.click(submitBtn); });
    expect(storeState.submitCitizenReport).not.toHaveBeenCalled();
  });

  it("renders boundary-valid coordinates (edge cases)", async () => {
    const { container } = render(<ReportForm />);
    const latInput = screen.getByPlaceholderText("Latitude (e.g. -1.29)");
    const lngInput = screen.getByPlaceholderText("Longitude (e.g. 36.82)");

    // Test northern boundary: lat=40
    await act(async () => {
      fireEvent.change(latInput, { target: { value: "40.0" } });
      fireEvent.change(lngInput, { target: { value: "60.0" } });
    });
    expect(container.textContent).not.toContain("Coordinates out of Africa bounds");

    // Test southern boundary: lat=-40
    await act(async () => {
      fireEvent.change(latInput, { target: { value: "-40.0" } });
      fireEvent.change(lngInput, { target: { value: "-25.0" } });
    });
    expect(container.textContent).not.toContain("Coordinates out of Africa bounds");
  });

  it("submit button disabled when description is only whitespace", async () => {
    render(<ReportForm />);
    const latInput = screen.getByPlaceholderText("Latitude (e.g. -1.29)");
    const lngInput = screen.getByPlaceholderText("Longitude (e.g. 36.82)");
    const descInput = screen.getByPlaceholderText("Describe what you observed...");
    const submitBtn = screen.getByRole("button", { name: "Submit Report" });

    await act(async () => {
      fireEvent.change(latInput, { target: { value: "-1.29" } });
      fireEvent.change(lngInput, { target: { value: "36.82" } });
      fireEvent.change(descInput, { target: { value: "   " } });
    });

    await act(async () => { fireEvent.click(submitBtn); });
    expect(storeState.submitCitizenReport).not.toHaveBeenCalled();
  });
});
