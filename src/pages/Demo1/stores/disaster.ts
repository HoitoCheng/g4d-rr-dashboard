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
  eventsError: string | null; // error or "mock" when using fallback data
  gnssStatus: GnssStatus | null;
  gnssLocation: { lat: number; lng: number };
  gnssError: string | null;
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
  eventsError: null,
  gnssStatus: null,
  gnssLocation: { lat: 5.0, lng: 20.0 },
  gnssError: null,
  reportFormOpen: false,
  citizenReports: (() => { try { const r = JSON.parse(localStorage.getItem("citizenReports") || "[]"); return Array.isArray(r) ? r : []; } catch { return []; } })(),
  showCitizenReports: false,
};

export const useDisasterStore = create<DisasterStore>((set, _get) => ({
  ...defaults,
  setSelectedDisasterId: (id) => set({ selectedDisasterId: id }),
  fetchEvents: async () => {
    set({ events: [...mockData], eventsLoading: false, eventsError: "mock" });
    try {
      const live = await fetchEonetEvents(60);
      if (live.length > 0) {
        set({ events: live, eventsError: null });
      } else {
        set({ eventsError: "empty" });
      }
    } catch {
      // Keep mock data if API fails
    }
  },
  fetchGnssStatus: async (lat: number, lng: number) => {
    try {
      const status = await computeGnssStatus(lat, lng);
      set({ gnssStatus: status, gnssLocation: { lat, lng }, gnssError: null });
    } catch (e) {
      set({ gnssError: e instanceof Error ? e.message : "GNSS fetch failed" });
    }
  },
  submitCitizenReport: (report) => {
    // Sanitize all user-supplied string fields to prevent XSS
    const sanitize = (s: string | undefined): string | undefined =>
      s !== undefined ? s.replace(/<[^>]*>/g, '').trim() || undefined : undefined;

    const newReport: CitizenReport = {
      ...report,
      description: sanitize(report.description) || "No description",
      reporterName: sanitize(report.reporterName),
      contact: sanitize(report.contact),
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
