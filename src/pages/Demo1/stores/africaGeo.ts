import { create } from "zustand";
import { fetchAfricaGeoData, type AfricaGeoEvent } from "@/services/africaGeoService";

interface AfricaGeoStore {
  africaGeoData: AfricaGeoEvent[];
  africaGeoLoading: boolean;
  showAfricaGeo: boolean;
  // Actions
  fetchAfricaGeoData: () => Promise<void>;
  setShowAfricaGeo: (v: boolean) => void;
  reset: () => void;
}

const defaults = {
  africaGeoData: [],
  africaGeoLoading: false,
  showAfricaGeo: false,
};

export const useAfricaGeoStore = create<AfricaGeoStore>((set, _get) => ({
  ...defaults,
  fetchAfricaGeoData: async () => {
    set({ africaGeoLoading: true });
    try {
      const data = await fetchAfricaGeoData();
      set({ africaGeoData: data, africaGeoLoading: false });
    } catch {
      set({ africaGeoLoading: false });
    }
  },
  setShowAfricaGeo: (v) => set({ showAfricaGeo: v }),
  reset: () => set(defaults),
}));
