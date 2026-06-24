import { create } from "zustand";
import { fetchEonetEvents, type DisasterEvent } from "@/services/eonetService";
import { mockData } from "@/disasterData";
import {
  computeGnssStatus,
  type GnssStatus,
} from "@/services/gnssService";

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

interface DisasterStore {
  selectedDisasterId: string | null;
  events: DisasterEvent[];
  eventsLoading: boolean;
  gnssStatus: GnssStatus | null;
  gnssLocation: { lat: number; lng: number };
  // Citizen reports
  reportFormOpen: boolean;
  citizenReports: CitizenReport[];
  showCitizenReports: boolean;
  // Actions
  setSelectedDisasterId: (id: string | null) => void;
  fetchEvents: () => Promise<void>;
  fetchGnssStatus: (lat: number, lng: number) => Promise<void>;
  submitCitizenReport: (report: Omit<CitizenReport, "id" | "createdAt" | "status" | "upvotes" | "source">) => void;
  setShowCitizenReports: (v: boolean) => void;
  setReportFormOpen: (v: boolean) => void;
  reset: () => void;
}

const defaults = {
  selectedDisasterId: null,
  events: [],
  eventsLoading: true,
  gnssStatus: null,
  gnssLocation: { lat: 5.0, lng: 20.0 },
  reportFormOpen: false,
  citizenReports: (() => { try { const r = JSON.parse(localStorage.getItem("citizenReports") || "[]"); return Array.isArray(r) ? r : []; } catch { return []; } })(),
  showCitizenReports: false,
};

export const useDisasterStore = create<DisasterStore>((set, _get) => ({
  ...defaults,
  setSelectedDisasterId: (id) => set({ selectedDisasterId: id }),
  fetchEvents: async () => {
    set({ events: [...mockData], eventsLoading: false });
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
    try {
      const existing = JSON.parse(localStorage.getItem("citizenReports") || "[]");
      localStorage.setItem("citizenReports", JSON.stringify([newReport, ...existing]));
    } catch { /* ignore */ }
  },
  setShowCitizenReports: (v) => set({ showCitizenReports: v }),
  setReportFormOpen: (v) => set({ reportFormOpen: v }),
  reset: () => set({
    ...defaults,
    citizenReports: defaults.citizenReports, // keep persisted
  }),
}));
