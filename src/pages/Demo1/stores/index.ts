import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { fetchEonetEvents, type DisasterEvent } from "@/services/eonetService";
import { mockData } from "@/disasterData";
import {
  computeGnssStatus,
  type GnssStatus,
} from "@/services/gnssService";

export type WeatherTemplate = 0 | 1 | 2 | 3 | 4;

export const WEATHER_TEMPLATES: { label: string; desc: string }[] = [
  { label: "基础实况", desc: "温湿度、气压、风向风力、能见度" },
  { label: "降水雷达", desc: "逐时雨量、累计降水、降水概率" },
  { label: "卫星云图", desc: "云层图层 + 灾害点位" },
  { label: "长期预报", desc: "7~15日天气预报" },
  { label: "特殊气象", desc: "高温/霜冻预警、空气质量、紫外线" },
];

interface DroneTelemetry {
  lat: number;
  lng: number;
  alt: number;
  speed: number;
  heading: number;
  hdop: number;
}

interface ConfigStore {
  mapPlayComplete: boolean;
  cloud: boolean;
  bar: boolean;
  rotation: boolean;
  heat: boolean;
  mode: boolean;
  drone: boolean;
  droneAction: string | null;
  weatherTemplate: WeatherTemplate;
  disasterPanel: boolean;
  selectedDisasterId: string | null;
  events: DisasterEvent[];
  eventsLoading: boolean;
  gnssStatus: GnssStatus | null;
  droneTelemetry: DroneTelemetry | null;
  gnssLocation: { lat: number; lng: number };
  toggle: (key: keyof Omit<ConfigStore, "toggle">) => void;
  setDroneAction: (action: string | null) => void;
  reset: () => void;
  fetchEvents: () => Promise<void>;
  fetchGnssStatus: (lat: number, lng: number) => Promise<void>;
}

export const useConfigStore = create<ConfigStore>()(
  subscribeWithSelector((set, _, store) => ({
    mapPlayComplete: false,
    cloud: false,
    bar: false,
    rotation: true,
    heat: true,
    mode: true,
    drone: false,
    droneAction: null,
    weatherTemplate: 0 as WeatherTemplate,
    disasterPanel: false,
    selectedDisasterId: null,
    events: [],
    eventsLoading: true,
    gnssStatus: null,
    droneTelemetry: null,
    gnssLocation: { lat: 5.0, lng: 20.0 }, // Africa center
    toggle: (key) => set((s) => ({ [key]: !s[key] })),
    setDroneAction: (action) => set({ droneAction: action }),
    reset: () => set(store.getInitialState()),
    fetchEvents: async () => {
      // Show mock data immediately, no waiting
      set({ events: [...mockData], eventsLoading: false });

      // Fetch live API data in background
      try {
        const live = await fetchEonetEvents(90);
        if (live.length > 0) set({ events: live });
      } catch {
        // Keep mock data if API fails
      }
    },
    fetchGnssStatus: async (lat: number, lng: number) => {
      try {
        const status = await computeGnssStatus(lat, lng);
        set({ gnssStatus: status, gnssLocation: { lat, lng } });
      } catch {
        // GNSS fetch failed silently
      }
    },
  }))
);
