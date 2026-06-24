import { create } from "zustand";

export interface DroneTelemetry {
  lat: number;
  lng: number;
  alt: number;
  speed: number;
  heading: number;
  hdop: number;
}

interface DroneStore {
  drone: boolean;
  droneAction: string | null;
  droneAnimDone: boolean;
  droneTelemetry: DroneTelemetry | null;
  // Actions
  setDroneAction: (action: string | null) => void;
  setDroneTelemetry: (telemetry: DroneTelemetry) => void;
  setDroneAnimDone: (v: boolean) => void;
  reset: () => void;
}

const defaults = {
  drone: false,
  droneAction: null,
  droneAnimDone: false,
  droneTelemetry: null,
};

export const useDroneStore = create<DroneStore>((set, _get) => ({
  ...defaults,
  setDroneAction: (action) => set({ droneAction: action }),
  setDroneTelemetry: (telemetry) => set({ droneTelemetry: telemetry }),
  setDroneAnimDone: (v) => set({ droneAnimDone: v }),
  reset: () => set(defaults),
}));

export const getDroneState = () => useDroneStore.getState();
