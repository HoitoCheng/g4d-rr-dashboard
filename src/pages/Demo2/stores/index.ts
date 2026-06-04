import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import {
  fetchEonetEvents,
  type DisasterEvent,
} from "@/services/eonetService";
import { mockData } from "@/disasterData";

interface ConfigStore {
  mapPlayComplete: boolean;
  events: DisasterEvent[];
  eventsLoading: boolean;
  toggle: (key: keyof Omit<ConfigStore, "toggle">) => void;
  reset: () => void;
  fetchEvents: () => Promise<void>;
}

export const useConfigStore = create<ConfigStore>()(
  subscribeWithSelector((set, _, store) => ({
    mapPlayComplete: false,
    events: [],
    eventsLoading: true,
    toggle: (key) => set((s) => ({ [key]: !s[key] })),
    reset: () => set(store.getInitialState()),
    fetchEvents: async () => {
      set({ eventsLoading: true });
      try {
        const live = await fetchEonetEvents(90);
        set({ events: live.length > 0 ? live : mockData, eventsLoading: false });
      } catch {
        set({ events: mockData, eventsLoading: false });
      }
    },
  }))
);
