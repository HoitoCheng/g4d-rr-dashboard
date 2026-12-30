import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

interface MapLayersStore {
  satelliteImagery: boolean;
  mapPlayComplete: boolean;
  cloud: boolean;
  bar: boolean;
  rotation: boolean;
  heat: boolean;
  // Actions
  toggle: (key: keyof Omit<MapLayersStore, "toggle">) => void;
  reset: () => void;
}

const defaults = {
  satelliteImagery: false,
  mapPlayComplete: false,
  cloud: false,
  bar: false,
  rotation: true,
  heat: true,
};

export const useMapLayersStore = create<MapLayersStore>()(
  subscribeWithSelector((set, _, store) => ({
    ...defaults,
    toggle: (key) => set((s) => ({ [key]: !s[key] })),
    reset: () => set(store.getInitialState()),
  }))
);
