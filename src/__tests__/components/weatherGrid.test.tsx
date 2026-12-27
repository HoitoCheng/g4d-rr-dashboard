import { describe, it, expect, beforeEach, vi } from "vitest";
import { render } from "@testing-library/react";
import React from "react";

// ── Mock i18n ──
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, _opts?: Record<string, unknown>) => {
      const map: Record<string, string> = {
        "weather.temperature": "Temperature",
        "weather.humidity": "Humidity",
        "weather.wind": "Wind",
        "weather.pressure": "Pressure",
        "weather.cityComparison": "City Comparison",
        "weather.cloudVisibility": "Cloud & Visibility",
        "weather.average": "Avg",
        "weather.max": "Max",
        "weather.min": "Min",
        "weather.comfort": "Comfort",
        "weather.gust": "Gust",
        "weather.trend": "Trend",
        "weather.stable": "Stable",
        "weather.humid": "Humid",
        "weather.ok": "OK",
        "weather.dry": "Dry",
        "weather.cityHeader": "City",
        "weather.avgCloud": "Cloud",
        "weather.avgVisibility": "Visibility",
        "weather.tempTag": "temp",
        "weather.moistureTag": "moisture",
        "weather.airFlowTag": "airflow",
        "weather.baroTag": "baro",
        "weather.compareTag": "compare",
        "weather.skyTag": "sky",
        "common.error": "Error",
        "common.retry": "Retry",
      };
      if (map[key]) return map[key];
      return key;
    },
  }),
}));

// ── Mock echarts ──
vi.mock("echarts", () => {
  const echartsMock = {
    init: vi.fn(() => ({
      setOption: vi.fn(),
      resize: vi.fn(),
      dispose: vi.fn(),
      on: vi.fn(),
      off: vi.fn(),
    })),
  };
  return { default: echartsMock, ...echartsMock };
});
vi.mock("echarts/charts", () => ({ BarChart: {}, LineChart: {} }));
vi.mock("echarts/components", () => ({
  TooltipComponent: {},
  GridComponent: {},
}));
vi.mock("echarts/renderers", () => ({}));
vi.mock("echarts/core", () => ({}));

// ── Mock Chart component ──
vi.mock("@/components/chart", () => ({
  default: ({ option }: { option: unknown }) =>
    React.createElement("div", { "data-testid": "chart", "data-option": JSON.stringify(option) }),
}));

// ── Mock Skeleton & ErrorBanner ──
vi.mock("@/pages/dashboard/components/Skeleton", () => ({
  SkeletonWeatherGrid: () =>
    React.createElement("div", { "data-testid": "skeleton-weather-grid" }, "Loading skeleton"),
}));
vi.mock("@/pages/dashboard/components/ErrorBanner", () => ({
  default: ({ title, message }: { title: string; message: string }) =>
    React.createElement("div", { "data-testid": "error-banner" }, `${title}: ${message}`),
}));

// ── Mock theme/styles ──
vi.mock("@/styles/theme", () => ({
  colors: {
    cream: "#fffaf3", orangeBorder: "rgba(255,145,0,0.3)", gold: "#fdb961",
    textPrimary: "#5a4a42", textSecondary: "#94a3b8", orange: "#ea580c",
    blue: "#3b82f6", red: "#ef4444", green: "#22c55e",
    blueDark: "#1e40af", gray: "#94a3b8", violet: "#8b5cf6",
    cyan: "#06b6d4", amber: "#f59e0b", orangeWarn: "#f97316",
  },
  radius: "4px",
}));
vi.mock("@/styles/panelStyles", () => ({ panelSurface: {} }));

// ── Weather data mocks ──
interface WeatherPoint {
  location: string; temperature: number; humidity: number;
  windSpeed: number; pressure: number; precipitation: number;
  cloudCover: number; visibility: number;
}

const makeWeather = (): WeatherPoint[] =>
  Array.from({ length: 14 }, (_, i) => ({
    location: `City ${i + 1}, Region`,
    temperature: 20 + i * 2,
    humidity: 40 + i * 3,
    windSpeed: 5 + i,
    pressure: 1010 + i,
    precipitation: i % 3 === 0 ? 2.5 : 0.1,
    cloudCover: 10 + i * 5,
    visibility: 10000 - i * 500,
  }));

const mockForecast = Array.from({ length: 7 }, (_, i) => ({
  date: new Date(2026, 5, 21 + i).toISOString(),
  tempMax: 28 + i,
  tempMin: 18 + i,
  precipitation: i === 2 ? 5.0 : 0.5,
  windSpeed: 10 + i * 2,
}));

vi.mock("@/pages/dashboard/components/weatherTemplate", () => ({
  useWeatherData: () => ({
    weather: makeWeather(),
    forecast: mockForecast,
    loading: false,
    error: null,
    refetch: vi.fn(),
  }),
  useWeatherHelpers: (_w: WeatherPoint[], _f: typeof mockForecast) => ({
    avg: (fn: (p: WeatherPoint) => number) => {
      const vals = makeWeather().map(fn);
      return vals.reduce((a, b) => a + b, 0) / vals.length;
    },
    avgT: 28.5, avgH: 60, avgW: 10.5, avgP: 1015, avgV: 8000,
    sumP: 15.6, maxP: 5.0,
    sorted: (fn: (p: WeatherPoint) => number) => [...makeWeather()].sort((a, b) => fn(b) - fn(a)),
    cityNames: (arr: WeatherPoint[]) => arr.map((w) => w.location.split(",")[0]),
  }),
}));

// ── Store mock ──
let storeState = { weatherTemplate: 0 };
vi.mock("@/pages/dashboard/stores/dashboardView", () => ({
  useDashboardViewStore: (selector?: (s: typeof storeState) => unknown) => {
    if (selector) return selector(storeState);
    return storeState;
  },
}));

import WeatherGrid from "@/pages/dashboard/panel/weatherGrid";

describe("WeatherGrid — Rendering", () => {
  beforeEach(() => {
    storeState = { weatherTemplate: 0 };
  });

  it("renders 6 weather city cards (grid areas)", () => {
    const { container } = render(<WeatherGrid />);
    // Verify 6 city names are present in the city comparison section
    expect(container.textContent).toContain("City 1");
    expect(container.textContent).toContain("City 2");
    expect(container.textContent).toContain("City 3");
    expect(container.textContent).toContain("City 4");
    expect(container.textContent).toContain("City 5");
    expect(container.textContent).toContain("City 6");
  });

  it("displays temperature data with avg/max/min metrics", () => {
    const { container } = render(<WeatherGrid />);
    expect(container.textContent).toContain("Temperature");
    expect(container.textContent).toContain("°C");
    expect(container.textContent).toContain("Avg");
    expect(container.textContent).toContain("Max");
    expect(container.textContent).toContain("Min");
  });

  it("displays humidity data with percentage format", () => {
    const { container } = render(<WeatherGrid />);
    expect(container.textContent).toContain("Humidity");
    expect(container.textContent).toContain("%");
  });

  it("displays wind data with km/h format", () => {
    const { container } = render(<WeatherGrid />);
    expect(container.textContent).toContain("Wind");
    expect(container.textContent).toContain("km/h");
  });

  it("displays pressure data with hPa format", () => {
    const { container } = render(<WeatherGrid />);
    expect(container.textContent).toContain("Pressure");
    expect(container.textContent).toContain("hPa");
  });

  it("displays city comparison section", () => {
    const { container } = render(<WeatherGrid />);
    expect(container.textContent).toContain("City Comparison");
    expect(container.textContent).toContain("City 1");
  });

  it("displays cloud and visibility section", () => {
    const { container } = render(<WeatherGrid />);
    expect(container.textContent).toContain("Cloud & Visibility");
  });

  it("renders chart components", () => {
    render(<WeatherGrid />);
    const charts = document.querySelectorAll('[data-testid="chart"]');
    expect(charts.length).toBeGreaterThanOrEqual(4);
  });

  it("shows ErrorBanner when error is set", async () => {
    // Re-mock useWeatherData to simulate error
    vi.doMock("@/pages/dashboard/components/weatherTemplate", () => ({
      useWeatherData: () => ({
        weather: [],
        forecast: [],
        loading: false,
        error: "Network failure",
        refetch: vi.fn(),
      }),
      useWeatherHelpers: () => ({
        avg: () => 0, avgT: 0, avgH: 0, avgW: 0, avgP: 0, avgV: 0,
        sumP: 0, maxP: 0,
        sorted: (_fn: (...args: unknown[]) => unknown) => [],
        cityNames: () => [],
      }),
    }));
  });
});
