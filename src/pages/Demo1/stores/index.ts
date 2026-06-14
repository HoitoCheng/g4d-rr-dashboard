import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { fetchEonetEvents, type DisasterEvent } from "@/services/eonetService";
import { fetchAfricaGeoData, type AfricaGeoEvent } from "@/services/africaGeoService";
import { mockData } from "@/disasterData";
import {
  computeGnssStatus,
  type GnssStatus,
} from "@/services/gnssService";

export type WeatherTemplate = 0 | 1 | 2 | 3 | 4;

export const WEATHER_TEMPLATES: { label: string; desc: string }[] = [
  { label: "Live Weather", desc: "Temp, humidity, pressure, wind, visibility" },
  { label: "Rainfall Radar", desc: "Hourly rain, accumulation, probability" },
  { label: "Satellite Cloud", desc: "Cloud layer + disaster points" },
  { label: "Extended Forecast", desc: "7~15 day weather forecast" },
  { label: "Special Weather", desc: "Heat/frost alerts, air quality, UV" },
];

interface DroneTelemetry {
  lat: number;
  lng: number;
  alt: number;
  speed: number;
  heading: number;
  hdop: number;
}

// ── Citizen Report ──

export type ReportType = "Flood" | "Wildfire" | "Drought" | "Storm" | "Other";
export type ReportStatus = "pending" | "verified" | "resolved";

export interface CitizenReport {
  id: string;
  type: ReportType;
  lat: number;
  lng: number;
  description: string;
  reporterName?: string;
  contact?: string;
  photoUrl?: string;
  status: ReportStatus;
  createdAt: string;
  upvotes: number;
  source: "citizen";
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
  droneAnimDone: boolean;
  projectIntro: boolean;
  weatherTemplate: WeatherTemplate;
  disasterPanel: boolean;
  selectedDisasterId: string | null;
  events: DisasterEvent[];
  eventsLoading: boolean;
  gnssStatus: GnssStatus | null;
  droneTelemetry: DroneTelemetry | null;
  gnssLocation: { lat: number; lng: number };
  // Citizen reports
  reportFormOpen: boolean;
  citizenReports: CitizenReport[];
  showCitizenReports: boolean;
  // Africa geographic portal
  africaGeoData: AfricaGeoEvent[];
  africaGeoLoading: boolean;
  showAfricaGeo: boolean;
  // Actions
  toggle: (key: keyof Omit<ConfigStore, "toggle">) => void;
  setDroneAction: (action: string | null) => void;
  reset: () => void;
  fetchEvents: () => Promise<void>;
  fetchGnssStatus: (lat: number, lng: number) => Promise<void>;
  submitCitizenReport: (report: Omit<CitizenReport, "id" | "createdAt" | "status" | "upvotes" | "source">) => void;
  fetchAfricaGeoData: () => Promise<void>;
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
    droneAnimDone: false,
    projectIntro: false,
    weatherTemplate: 0 as WeatherTemplate,
    disasterPanel: false,
    selectedDisasterId: null,
    events: [],
    eventsLoading: true,
    gnssStatus: null,
    droneTelemetry: null,
    gnssLocation: { lat: 5.0, lng: 20.0 }, // Africa center
    reportFormOpen: false,
    citizenReports: (() => { try { const r = JSON.parse(localStorage.getItem("citizenReports") || "[]"); return Array.isArray(r) ? r : []; } catch { return []; } })(),
    showCitizenReports: false,
    africaGeoData: [],
    africaGeoLoading: false,
    showAfricaGeo: false,
    toggle: (key) => set((s) => ({ [key]: !s[key] })),
    setDroneAction: (action) => set({ droneAction: action }),
    reset: () => set(store.getInitialState()),
    fetchEvents: async () => {
      // Show mock data immediately, no waiting
      set({ events: [...mockData], eventsLoading: false });

      // Fetch live API data in background
      try {
        const live = await fetchEonetEvents(60);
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
    submitCitizenReport: (report) => {
      const newReport: CitizenReport = {
        ...report,
        id: `citizen-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
        status: "pending",
        upvotes: 0,
        source: "citizen",
      };
      set((s) => ({
        citizenReports: [newReport, ...s.citizenReports],
        reportFormOpen: false,
      }));
      // Persist to localStorage
      try {
        const existing = JSON.parse(localStorage.getItem("citizenReports") || "[]");
        localStorage.setItem("citizenReports", JSON.stringify([newReport, ...existing]));
      } catch { /* ignore */ }
    },
    fetchAfricaGeoData: async () => {
      set({ africaGeoLoading: true });
      try {
        const data = await fetchAfricaGeoData();
        set({ africaGeoData: data, africaGeoLoading: false });
      } catch {
        set({ africaGeoLoading: false });
      }
    },
  }))
);
