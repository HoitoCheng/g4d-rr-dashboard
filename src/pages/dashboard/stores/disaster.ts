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
  autoNavigate: boolean;
  events: DisasterEvent[];
  eventsLoading: boolean;
  eventsUpdatedAt: number | null;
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
  setAutoNavigate: (v: boolean) => void;
  fetchEvents: () => Promise<void>;
  fetchGnssStatus: (lat: number, lng: number) => Promise<void>;
  submitCitizenReport: (report: Omit<CitizenReport, "id" | "createdAt" | "status" | "upvotes" | "source">) => void;
  setShowCitizenReports: (v: boolean) => void;
  setReportFormOpen: (v: boolean) => void;
  reset: () => void;
}

const defaults = {
  selectedDisasterId: null,
  autoNavigate: true,
  events: [...mockData],
  eventsLoading: false,
  eventsUpdatedAt: null,
  eventsError: "mock",
  gnssStatus: null,
  gnssLocation: { lat: 5.0, lng: 20.0 },
  gnssError: null,
  reportFormOpen: false,
  citizenReports: (() => { try { const r = JSON.parse(localStorage.getItem("citizenReports") || "[]"); return Array.isArray(r) ? r : []; } catch { return []; } })(),
  showCitizenReports: false,
};

const DRONE_HUBS = [
  { lat: -1.2921, lng: 36.8219 },
  { lat: 5.6037, lng: -0.1870 },
  { lat: -26.2041, lng: 28.0473 },
  { lat: 9.0240, lng: 38.7469 },
];

function distanceToNearestHub(event: DisasterEvent) {
  return Math.min(
    ...DRONE_HUBS.map((hub) => Math.hypot(event.lat - hub.lat, event.lng - hub.lng))
  );
}

function getDefaultMissionTarget(events: DisasterEvent[]) {
  const candidates = events
    .filter((event) => event.riskLevel === "High")
    .filter((event) => distanceToNearestHub(event) > 1);

  const riskScore: Record<string, number> = { High: 3, Medium: 2, Low: 1 };
  const byPriority = (a: DisasterEvent, b: DisasterEvent) => {
    const riskDelta = (riskScore[b.riskLevel] ?? 0) - (riskScore[a.riskLevel] ?? 0);
    if (riskDelta !== 0) return riskDelta;
    const envA = a.envIndex ?? 100;
    const envB = b.envIndex ?? 100;
    if (envA !== envB) return envA - envB;
    return distanceToNearestHub(b) - distanceToNearestHub(a);
  };

  return candidates.sort((a, b) => {
    const envA = a.envIndex ?? 100;
    const envB = b.envIndex ?? 100;
    if (envA !== envB) return envA - envB;
    return distanceToNearestHub(b) - distanceToNearestHub(a);
  })[0] ?? [...events].sort(byPriority)[0] ?? null;
}

export const useDisasterStore = create<DisasterStore>((set, get) => ({
  ...defaults,
  setSelectedDisasterId: (id) => set({ selectedDisasterId: id }),
  setAutoNavigate: (v) => set({ autoNavigate: v }),
  fetchEvents: async () => {
    const selectTarget = (events: DisasterEvent[]) => {
      const target = events.find(e => e.id === get().selectedDisasterId) ?? getDefaultMissionTarget(events);
      if (!target) return;
      set({ selectedDisasterId: target.id });
      void get().fetchGnssStatus(target.lat, target.lng);
    };
    if (!get().selectedDisasterId) selectTarget(get().events);

    try {
      const live = await fetchEonetEvents(60);
      if (live.length > 0) {
        set({ events: live, eventsLoading: false, eventsError: null, eventsUpdatedAt: Date.now() });
        selectTarget(live);
      } else if (get().eventsError !== "mock") {
        set({ eventsError: "empty" });
      }
    } catch {
      if (get().eventsUpdatedAt !== null) set({ eventsError: "network" });
    }
  },
  fetchGnssStatus: async (lat: number, lng: number) => {
    const previous = get().gnssLocation;
    const location = { lat, lng };
    const moved = previous.lat !== lat || previous.lng !== lng;
    set({ gnssLocation: location, gnssError: null, ...(moved && { gnssStatus: null }) });
    try {
      const status = await computeGnssStatus(lat, lng);
      if (get().gnssLocation === location) set({ gnssStatus: status, gnssError: null });
    } catch (e) {
      if (get().gnssLocation !== location) return;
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
