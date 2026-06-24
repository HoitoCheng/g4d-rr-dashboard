import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type DashboardMode = "charts" | "weather" | "disaster" | "intro" | "gnss" | "drone";

interface DashboardViewStore {
  mode: boolean; // true = charts, false = weather
  weatherTemplate: 0 | 1 | 2 | 3 | 4;
  disasterPanel: boolean;
  projectIntro: boolean;
  // Actions
  setView: (view: DashboardMode) => void;
  setWeatherTemplate: (t: 0 | 1 | 2 | 3 | 4) => void;
  reset: () => void;
}

const defaults = {
  mode: true,
  weatherTemplate: 0 as 0 | 1 | 2 | 3 | 4,
  disasterPanel: false,
  projectIntro: false,
};

export const useDashboardViewStore = create<DashboardViewStore>()(subscribeWithSelector((set, get) => ({
  ...defaults,
  setView: (view) => {
    const overrides: Partial<Omit<DashboardViewStore, "setView">> = {
      mode: view === "charts" || view === "weather" ? view === "charts" : false,
      weatherTemplate: view === "weather" ? get().weatherTemplate : 0,
      disasterPanel: view === "disaster",
      projectIntro: view === "intro",
    };
    if (view === "gnss") {
      overrides.mode = false;
      overrides.weatherTemplate = 0;
      overrides.disasterPanel = false;
      overrides.projectIntro = false;
      // bar is handled by mapLayersStore
    }
    if (view === "drone") {
      overrides.mode = false;
      overrides.weatherTemplate = 0;
      overrides.disasterPanel = false;
      overrides.projectIntro = false;
    }
    set(overrides as any);
  },
  setWeatherTemplate: (weatherTemplate) => set({ weatherTemplate }),
  reset: () => set(defaults),
})));
