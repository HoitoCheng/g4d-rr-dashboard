import { useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { useDroneStore } from "../stores/drone";
import { useDisasterStore } from "../stores/disaster";
import { planMission, type MissionPlan } from "@/services/pathPlanningService";
import { FloatEmoji } from "./emojiAnimations";

type MissionStatus = "idle" | "planned" | "running" | "complete" | "aborted";

interface MissionStep {
  id: string;
  label: string;
  detail: string;
  action?: "takeoff" | "rescue" | "drop" | "upload";
  duration: number;
}

const Card = styled.div`
  position: relative;
  background: rgba(255, 248, 238, 0.9);
  border: 1px solid rgba(255, 145, 0, 0.3);
  backdrop-filter: blur(7px);
  border-radius: 4px;
  padding: 15px;
  display: flex;
  flex-direction: column;
  pointer-events: auto;
  z-index: 9999;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s ease;

  &::before {
    content: "";
    position: absolute;
    top: 0; left: 0;
    width: 12px; height: 12px;
    border-top: 2px solid #ea580c;
    border-left: 2px solid #ea580c;
    transition: all 0.3s ease;
    pointer-events: none;
  }
  &::after {
    content: "";
    position: absolute;
    bottom: 0; right: 0;
    width: 12px; height: 12px;
    border-bottom: 2px solid #ea580c;
    border-right: 2px solid #ea580c;
    transition: all 0.3s ease;
    pointer-events: none;
  }
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(255, 103, 21, 0.12);
  }
  &:hover::before,
  &:hover::after {
    width: 100%; height: 100%;
    opacity: 0.5;
  }
`;

const CardTitle = styled.div`
  font-size: 20px;
  font-weight: 700;
  color: #3d2f28;
  margin-bottom: 10px;
  padding-left: 10px;
  border-left: 4px solid #fdb961;
  display: flex;
  justify-content: space-between;
  align-items: center;

  span {
    font-size: 13px;
    color: rgba(0, 0, 0, 0.5);
    font-weight: 600;
  }
`;

const DroneBtn = styled.button<{ $color?: string; $disabled?: boolean }>`
  width: 100%; padding: 12px 14px;
  border: 1px solid rgba(255, 145, 0, 0.2); border-radius: 6px;
  cursor: ${({ $disabled }) => $disabled ? "not-allowed" : "pointer"};
  font-size: 14px; font-weight: 600; color: #fff;
  background: ${({ $color, $disabled }) => $disabled ? "rgba(90, 74, 66, 0.25)" : $color || "#348eda"};
  transition: all 0.2s; pointer-events: auto;
  opacity: ${({ $disabled }) => $disabled ? 0.5 : 1};
  &:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.1); }
`;

// ── GNSS Quality Gate Indicator ──
const gnssPulse = `
  @keyframes gnssPulse {
    0%, 100% { opacity: 1; box-shadow: 0 0 8px rgba(34, 197, 94, 0.6); }
    50% { opacity: 0.6; box-shadow: 0 0 20px rgba(34, 197, 94, 0.25); }
  }
`;

const gnssBlink = `
  @keyframes gnssBlink {
    0%, 100% { opacity: 1; box-shadow: 0 0 10px rgba(239, 68, 68, 0.7); }
    50% { opacity: 0.35; box-shadow: 0 0 4px rgba(239, 68, 68, 0.15); }
  }
`;

const GnssGateBar = styled.div<{ $degraded: boolean }>`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  margin: 0 15px;
  border-radius: 6px;
  border: 1px solid ${({ $degraded }) => $degraded ? "rgba(239, 68, 68, 0.35)" : "rgba(34, 197, 94, 0.35)"};
  background: ${({ $degraded }) => $degraded ? "rgba(239, 68, 68, 0.08)" : "rgba(34, 197, 94, 0.08)"};
  ${({ $degraded }) => $degraded ? gnssBlink : gnssPulse}
`;

const GnssDot = styled.div<{ $degraded: boolean }>`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: ${({ $degraded }) => $degraded ? "#ef4444" : "#22c55e"};
  animation: ${({ $degraded }) => $degraded ? "gnssBlink" : "gnssPulse"} 2s ease-in-out infinite;
  flex-shrink: 0;
`;

const GnssText = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

const GnssStatusLabel = styled.span<{ $degraded: boolean }>`
  font-size: 13px;
  font-weight: 700;
  color: ${({ $degraded }) => $degraded ? "#ef4444" : "#15803d"};
  line-height: 1.3;
`;

const GnssHdopBadge = styled.span<{ $degraded: boolean }>`
  font-size: 11px;
  font-weight: 600;
  color: ${({ $degraded }) => $degraded ? "#b91c1c" : "#166534"};
  font-family: monospace;
`;

const LogList = styled.div`
  font-size: 13px;
`;

const LogItem = styled.div`
  padding: 6px 0; border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  color: #3d2f28; line-height: 1.5; font-weight: 500;
`;

const LogTime = styled.span`
  color: #64748b; margin-right: 4px; font-weight: 600;
`;

const LogTag = styled.span<{ $color: string }>`
  display: inline-block; padding: 0 6px; border-radius: 3px;
  font-size: 11px; font-weight: 600; color: #fff;
  background: ${({ $color }) => $color}; margin-right: 4px;
`;

const TeleItem = ({ label, value }: { label: string; value: string }) => (
  <div style={{ background: "rgba(255,245,232,0.7)", borderRadius: 4, padding: "8px 10px", textAlign: "center", border: "1px solid rgba(234, 88, 12, 0.15)" }}>
    <div style={{ fontSize: 10, color: "#64748b", fontWeight: 600, marginBottom: 2 }}>{label}</div>
    <div style={{ fontSize: 18, fontWeight: 700, color: "#3d2f28", fontFamily: "monospace" }}>{value}</div>
  </div>
);

const EmptyState = styled.div`
  flex: 1; display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  color: #94a3b8; font-size: 14px; gap: 8px;
`;

const MissionBrief = styled.div`
  padding: 12px 15px 10px;
  border-bottom: 1px solid rgba(255, 145, 0, 0.15);
`;

const MissionTitle = styled.div`
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #ea580c;
  margin-bottom: 8px;
`;

const TargetName = styled.div`
  font-size: 16px;
  font-weight: 800;
  color: #3d2f28;
  line-height: 1.25;
`;

const TargetMeta = styled.div`
  margin-top: 5px;
  font-size: 12px;
  color: #64748b;
  line-height: 1.45;
`;

const ReadinessGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  margin-top: 10px;
`;

const ReadinessCell = styled.div<{ $tone?: "ok" | "warn" | "real" | "sim" }>`
  border-radius: 6px;
  padding: 8px;
  border: 1px solid ${({ $tone }) =>
    $tone === "ok" || $tone === "real" ? "rgba(22, 163, 74, 0.25)" :
    $tone === "warn" ? "rgba(245, 158, 11, 0.3)" :
    "rgba(234, 88, 12, 0.18)"};
  background: ${({ $tone }) =>
    $tone === "ok" || $tone === "real" ? "rgba(22, 163, 74, 0.08)" :
    $tone === "warn" ? "rgba(245, 158, 11, 0.1)" :
    "rgba(255, 245, 232, 0.68)"};
`;

const CellLabel = styled.div`
  font-size: 10px;
  font-weight: 700;
  color: #64748b;
  margin-bottom: 3px;
`;

const CellValue = styled.div`
  font-size: 13px;
  font-weight: 800;
  color: #3d2f28;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ConfidenceStrip = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 9px;
`;

const ConfidenceBadge = styled.span<{ $kind: "real" | "derived" | "simulated" }>`
  display: inline-flex;
  align-items: center;
  padding: 3px 7px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: ${({ $kind }) =>
    $kind === "real" ? "#166534" : $kind === "derived" ? "#92400e" : "#5b21b6"};
  border: 1px solid ${({ $kind }) =>
    $kind === "real" ? "rgba(22, 101, 52, 0.25)" :
    $kind === "derived" ? "rgba(146, 64, 14, 0.25)" :
    "rgba(91, 33, 182, 0.22)"};
  background: ${({ $kind }) =>
    $kind === "real" ? "rgba(22, 163, 74, 0.09)" :
    $kind === "derived" ? "rgba(245, 158, 11, 0.12)" :
    "rgba(139, 92, 246, 0.09)"};
`;

const ActionDeck = styled.div`
  padding: 12px 15px;
  border-bottom: 1px solid rgba(255, 145, 0, 0.15);
`;

const PrimaryMissionButton = styled.button<{ $disabled?: boolean }>`
  width: 100%;
  min-height: 48px;
  border: 1px solid ${({ $disabled }) => $disabled ? "rgba(90, 74, 66, 0.22)" : "rgba(22, 163, 74, 0.35)"};
  border-radius: 8px;
  background: ${({ $disabled }) => $disabled
    ? "rgba(90, 74, 66, 0.22)"
    : "linear-gradient(135deg, #16a34a, #22c55e)"};
  color: #fff;
  font-size: 15px;
  font-weight: 900;
  cursor: ${({ $disabled }) => $disabled ? "not-allowed" : "pointer"};
  box-shadow: ${({ $disabled }) => $disabled ? "none" : "0 10px 24px rgba(22, 163, 74, 0.18)"};
  opacity: ${({ $disabled }) => $disabled ? 0.55 : 1};
  pointer-events: auto;
  transition: transform 0.18s ease, filter 0.18s ease;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    filter: brightness(1.05);
  }
`;

const ControlRow = styled.div`
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  gap: 6px;
  margin-top: 7px;
`;

const StageRail = styled.div`
  padding: 10px 15px 11px;
  border-bottom: 1px solid rgba(255, 145, 0, 0.15);
`;

const StageTitle = styled.div`
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #ea580c;
  margin-bottom: 8px;
`;

const StageGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 5px;
`;

const StageItem = styled.div<{ $state: "done" | "active" | "pending" }>`
  min-height: 60px;
  border-radius: 6px;
  padding: 7px 4px;
  text-align: center;
  border: 1px solid ${({ $state }) =>
    $state === "done" ? "rgba(22, 163, 74, 0.28)" :
    $state === "active" ? "rgba(234, 88, 12, 0.38)" :
    "rgba(234, 88, 12, 0.12)"};
  background: ${({ $state }) =>
    $state === "done" ? "rgba(22, 163, 74, 0.09)" :
    $state === "active" ? "rgba(234, 88, 12, 0.12)" :
    "rgba(255, 245, 232, 0.45)"};

  @media (max-width: 1100px) {
    min-height: 34px;
    padding: 6px 3px;
  }
`;

const StageIndex = styled.div<{ $state: "done" | "active" | "pending" }>`
  width: 18px;
  height: 18px;
  margin: 0 auto 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-size: 10px;
  font-weight: 900;
  color: #fff;
  background: ${({ $state }) =>
    $state === "done" ? "#16a34a" :
    $state === "active" ? "#ea580c" :
    "#cbd5e1"};
`;

const StageLabel = styled.div`
  font-size: 10px;
  line-height: 1.18;
  font-weight: 800;
  color: #3d2f28;
  overflow-wrap: anywhere;

  @media (max-width: 1100px) {
    display: none;
  }
`;

const TelemetryPanel = styled.div`
  padding: 10px 15px;
  border-bottom: 1px solid rgba(255, 145, 0, 0.15);
`;

const ManualActions = styled.div`
  padding: 9px 15px;
  border-bottom: 1px solid rgba(255, 145, 0, 0.15);
`;

const ManualLabel = styled.div`
  font-size: 10px;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #64748b;
  margin-bottom: 6px;
`;

const ManualGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5px;
`;

const PanelShell = styled.div`
  grid-area: 1 / 1 / 7 / 2;
  position: relative;
  overflow: visible;
  width: 430px;
  max-width: calc(100vw - 32px);

  @media (max-width: 900px) {
    grid-area: 1 / 1 / 7 / 5;
    width: min(430px, calc(100vw - 24px));
  }
`;

function formatEta(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

export default function DroneConsole() {
  const { t } = useTranslation();

  const MISSION_STEPS: MissionStep[] = useMemo(() => [
    { id: "intake", label: t("drone.mission.intake"), detail: t("drone.mission.intakeDetail"), duration: 800 },
    { id: "gates", label: t("drone.mission.gates"), detail: t("drone.mission.gatesDetail"), duration: 900 },
    { id: "plan", label: t("drone.mission.plan"), detail: t("drone.mission.planDetail"), duration: 700 },
    { id: "launch", label: t("drone.mission.launch"), action: "takeoff", detail: t("drone.mission.launchDetail"), duration: 1400 },
    { id: "detect", label: t("drone.mission.detect"), action: "rescue", detail: t("drone.mission.detectDetail"), duration: 1200 },
    { id: "deliver", label: t("drone.mission.deliver"), action: "drop", detail: t("drone.mission.deliverDetail"), duration: 1000 },
    { id: "sync", label: t("drone.mission.sync"), action: "upload", detail: t("drone.mission.syncDetail"), duration: 600 },
  ], [t]);

  const [logs, setLogs] = useState<string[]>(() => [
    new Date().toLocaleString() + ": " + t("drone.mission.consoleReady"),
    new Date().toLocaleString() + ": " + t("drone.mission.preFlight"),
  ]);
  const logRef = useRef<HTMLDivElement>(null);
  const setDroneAction = useDroneStore((s) => s.setDroneAction);
  const droneTelemetry = useDroneStore((s) => s.droneTelemetry);
  const droneAnimDone = useDroneStore((s) => s.droneAnimDone);
  const events = useDisasterStore((s) => s.events);
  const selectedDisasterId = useDisasterStore((s) => s.selectedDisasterId);
  const gnssStatus = useDisasterStore((s) => s.gnssStatus);
  const setDroneAnimDone = (v: boolean) => useDroneStore.setState({ droneAnimDone: v });

  const targetEvent = useMemo(() => {
    const selected = events.find((e) => e.id === selectedDisasterId);
    if (selected) return selected;
    const high = events.filter((e) => e.riskLevel === "High");
    return high.length > 0 ? high[0] : events[0];
  }, [events, selectedDisasterId]);

  const missionPlan = useMemo(() => {
    if (!targetEvent) return null;
    return planMission({ lat: targetEvent.lat, lng: targetEvent.lng });
  }, [targetEvent]);

  const gnssPrefix = useMemo(() => {
    if (!gnssStatus) return t("gnss.noFix");
    return `Galileo ${gnssStatus.visibleCount}/30 | ${gnssStatus.fixType} | GDOP ${gnssStatus.gdop.toFixed(1)}`;
  }, [gnssStatus, t]);

  const hdopGateDegraded = useMemo(() => {
    if (!droneTelemetry) return null; // no telemetry yet → no gate
    return droneTelemetry.hdop >= 2;
  }, [droneTelemetry]);

  const missionReady = Boolean(targetEvent && missionPlan && (!gnssStatus || gnssStatus.visibleCount >= 4));

  const [missionStatus, setMissionStatus] = useState<MissionStatus>("idle");
  const [missionStepIdx, setMissionStepIdx] = useState(-1);
  const [autoQuickRunning, setAutoQuickRunning] = useState(false);
  const autoQuickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const addLog = (msg: string, tag?: { label: string; color: string }) => {
    const ts = new Date().toLocaleString();
    setLogs((prev) => [...prev, `${ts}: ${tag ? `[${tag.label}] ` : ""}${msg}`]);
    setTimeout(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; }, 50);
  };

  // Core mission automation
  useEffect(() => {
    if (missionStatus !== "running" || missionStepIdx < 0 || missionStepIdx >= MISSION_STEPS.length) return;
    const step = MISSION_STEPS[missionStepIdx];
    addLog(`▶ [${missionStepIdx + 1}/${MISSION_STEPS.length}] ${step.label}`, { label: (missionStepIdx + 1).toString(), color: "#e67e22" });
    addLog(`  ${step.detail}`);
    if (step.action) {
      setDroneAnimDone(false);
      setDroneAction(`${step.action}-${Date.now()}`);
    } else {
      setTimeout(() => advanceStep(step.label, missionStepIdx), step.duration);
    }
  }, [missionStepIdx]); // eslint-disable-line

  // Listen for animation completion
  useEffect(() => {
    if (missionStatus !== "running" || missionStepIdx < 0 || !droneAnimDone) return;
    const step = MISSION_STEPS[missionStepIdx];
    if (!step?.action) return;
    setDroneAnimDone(false);
    advanceStep(step.label, missionStepIdx);
  }, [droneAnimDone]); // eslint-disable-line

  function advanceStep(label: string, idx: number) {
    addLog(`✓ ${label} complete`, { label: "DONE", color: "#22c55e" });
    if (idx + 1 < MISSION_STEPS.length) setMissionStepIdx(idx + 1);
    else {
      setMissionStatus("complete");
      addLog(t("drone.mission.complete"), { label: "SUCCESS", color: "#22c55e" });
      addLog(t("drone.mission.synced"));
    }
  }

  const runMission = () => {
    if (missionStatus === "running") return;
    setMissionStatus("running");
    setDroneAnimDone(false);
    setDroneAction(`preview-${Date.now()}`);

    if (targetEvent) {
      const plan: MissionPlan = planMission({ lat: targetEvent.lat, lng: targetEvent.lng });
      addLog(t("drone.mission.initiated"), { label: "MISSION", color: "#348eda" });
      addLog(t("drone.mission.disaster", { type: targetEvent.type, location: targetEvent.location }));
      addLog(t("drone.mission.hub", { name: plan.hub.name, country: plan.hub.country }));
      addLog(t("drone.mission.launchSite", {
        name: plan.sortieLaunchName,
        country: plan.sortieLaunchCountry,
        kind: plan.sortieLaunchKind,
      }));
      addLog(t("drone.mission.distance", { distance: plan.deploymentDistanceKm, eta: plan.deploymentEtaMin }));
      addLog(t("drone.mission.fuel", { distance: plan.sortieDistanceKm, fuel: plan.batteryUsePercent, alt: plan.optimalAltitudeM }));
      addLog(t("drone.mission.waypoints", { count: plan.waypoints.length }));
      addLog(`${gnssPrefix} | ${t("drone.mission.gnssRef")}`);
    } else {
      addLog(t("drone.mission.initiated"), { label: "MISSION", color: "#348eda" });
      addLog(`${gnssPrefix} | ${t("drone.mission.gnssRef")}`);
    }

    setMissionStepIdx(0);
  };

  const abortMission = () => {
    if (autoQuickTimerRef.current) { clearTimeout(autoQuickTimerRef.current); autoQuickTimerRef.current = null; }
    setAutoQuickRunning(false);
    setMissionStatus("aborted");
    setMissionStepIdx(-1);
    addLog(t("drone.mission.aborted"), { label: "ABORT", color: "#ef4444" });
  };

  const resetMission = () => {
    if (autoQuickTimerRef.current) { clearTimeout(autoQuickTimerRef.current); autoQuickTimerRef.current = null; }
    setAutoQuickRunning(false);
    setMissionStatus("idle");
    setMissionStepIdx(-1);
    addLog(t("drone.mission.reset"));
  };

  const handleQuickAction = (action: string, label: string) => {
    addLog(`${gnssPrefix}`);
    if (action === "takeoff") addLog(t("drone.mission.takeoff", { label }));
    else if (action === "rescue") addLog(t("drone.mission.rescue", { label }));
    else if (action === "drop") addLog(t("drone.mission.drop", { label }));
    else if (action === "upload") addLog(t("drone.mission.upload", { label, count: events.length }));
    if (targetEvent) addLog(t("drone.mission.target", { type: targetEvent.type, location: targetEvent.location.split(",")[0] }));
    setDroneAction(`${action}-${Date.now()}`);
  };

  const runAutoQuickMission = () => {
    if (autoQuickRunning || missionStatus === "running") return;
    setAutoQuickRunning(true);
    const actions = ["takeoff", "rescue", "drop", "upload"] as const;
    const labels = [
      t("drone.actions.autoTakeoff"),
      t("drone.actions.infraredRescue"),
      t("drone.actions.emergencyDrop"),
      t("drone.actions.upload"),
    ];
    addLog(t("drone.mission.autoQuickStart"), { label: "AUTO", color: "#348eda" });
    let idx = 0;
    const runNext = () => {
      if (idx >= actions.length) {
        setAutoQuickRunning(false);
        addLog(t("drone.mission.autoQuickComplete"), { label: "DONE", color: "#22c55e" });
        return;
      }
      handleQuickAction(actions[idx], labels[idx] as string);
      idx++;
      const delay = 1200 + Math.random() * 800;
      autoQuickTimerRef.current = setTimeout(runNext, delay);
    };
    runNext();
  };

  return (
    <PanelShell>
      <Card style={{ height: "100%", display: "flex", flexDirection: "column", gap: 0 }}>
        <MissionBrief>
          <MissionTitle>{t("drone.control.title")}</MissionTitle>
          {targetEvent && missionPlan ? (
            <>
              <TargetName>{targetEvent.type} · {targetEvent.location}</TargetName>
              <TargetMeta>
                {t("drone.control.summary")}<br />
                {t("drone.control.launchMeta", {
                  name: missionPlan.sortieLaunchName,
                  country: missionPlan.sortieLaunchCountry,
                })}
              </TargetMeta>
              <ReadinessGrid>
                <ReadinessCell $tone="real">
                  <CellLabel>{t("drone.control.liveSignal")}</CellLabel>
                  <CellValue>{targetEvent.source}</CellValue>
                </ReadinessCell>
                <ReadinessCell $tone={missionReady ? "ok" : "warn"}>
                  <CellLabel>{t("drone.control.gnssGate")}</CellLabel>
                  <CellValue>{gnssStatus ? gnssStatus.fixType : t("gnss.acquiring")}</CellValue>
                </ReadinessCell>
                <ReadinessCell>
                  <CellLabel>{t("drone.control.eta")}</CellLabel>
                  <CellValue>{formatEta(missionPlan.deploymentEtaMin)}</CellValue>
                </ReadinessCell>
                <ReadinessCell>
                  <CellLabel>{t("drone.control.hub")}</CellLabel>
                  <CellValue>{missionPlan.sortieLaunchName}</CellValue>
                </ReadinessCell>
                <ReadinessCell>
                  <CellLabel>{t("drone.control.route")}</CellLabel>
                  <CellValue>{missionPlan.sortieDistanceKm} km</CellValue>
                </ReadinessCell>
                <ReadinessCell $tone={missionPlan.batteryUsePercent < 80 ? "ok" : "warn"}>
                  <CellLabel>{t("drone.control.fuel")}</CellLabel>
                  <CellValue>{missionPlan.batteryUsePercent}%</CellValue>
                </ReadinessCell>
              </ReadinessGrid>
              <ConfidenceStrip aria-label="Data confidence">
                <ConfidenceBadge $kind="real">{t("drone.control.realEonet")}</ConfidenceBadge>
                <ConfidenceBadge $kind="real">{t("drone.control.realWeather")}</ConfidenceBadge>
                <ConfidenceBadge $kind="derived">{t("drone.control.derivedEco")}</ConfidenceBadge>
                <ConfidenceBadge $kind="simulated">{t("drone.control.simDrone")}</ConfidenceBadge>
              </ConfidenceStrip>
            </>
          ) : (
            <TargetMeta>{t("drone.control.waiting")}</TargetMeta>
          )}
        </MissionBrief>

        <ActionDeck>
          <PrimaryMissionButton
            onClick={runMission}
            disabled={missionStatus === "running" || hdopGateDegraded === true}
            $disabled={missionStatus === "running" || hdopGateDegraded === true}
          >
            {missionStatus === "running" ? t("drone.control.missionRunning") : missionStatus === "complete" ? t("drone.control.missionComplete") : t("drone.control.runFullMission")}
          </PrimaryMissionButton>
          <ControlRow>
            <DroneBtn $color="#f59e0b" onClick={runAutoQuickMission} $disabled={autoQuickRunning || missionStatus === "running" || hdopGateDegraded === true} style={{ fontSize: 12, padding: "9px 6px" }}>
              {autoQuickRunning ? t("drone.control.autoRunning") : t("drone.control.autoQuick")}
            </DroneBtn>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              <DroneBtn $color="#ef4444" onClick={abortMission} $disabled={missionStatus !== "running"} style={{ fontSize: 12, padding: "9px 6px" }}>{t("drone.control.abort")}</DroneBtn>
              <DroneBtn $color="#94a3b8" onClick={resetMission} style={{ fontSize: 12, padding: "9px 6px" }}>{t("drone.control.reset")}</DroneBtn>
            </div>
          </ControlRow>
          {gnssStatus && <div style={{ fontSize: 12, color: "#64748b", textAlign: "center", marginTop: 7 }}><FloatEmoji>📡</FloatEmoji> {gnssPrefix}</div>}
        </ActionDeck>

        <StageRail>
          <StageTitle>{t("drone.control.missionStages")}</StageTitle>
          <StageGrid>
            {MISSION_STEPS.map((step, index) => {
              const state = missionStatus === "complete" || index < missionStepIdx
                ? "done"
                : index === missionStepIdx && missionStatus === "running"
                  ? "active"
                  : "pending";
              return (
                <StageItem key={step.id} $state={state}>
                  <StageIndex $state={state}>{state === "done" ? "✓" : index + 1}</StageIndex>
                  <StageLabel>{step.label}</StageLabel>
                </StageItem>
              );
            })}
          </StageGrid>
        </StageRail>

        <TelemetryPanel>
          <ManualLabel>{t("drone.control.telemetry")}</ManualLabel>
          {droneTelemetry ? (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5 }}>
                <TeleItem label={t("drone.telemetry.latitude")} value={`${droneTelemetry.lat.toFixed(4)}°`} />
                <TeleItem label={t("drone.telemetry.longitude")} value={`${droneTelemetry.lng.toFixed(4)}°`} />
                <TeleItem label={t("drone.telemetry.altitude")} value={`${droneTelemetry.alt.toFixed(0)} m`} />
                <TeleItem label={t("drone.telemetry.speed")} value={`${droneTelemetry.speed.toFixed(1)} m/s`} />
              </div>
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 6, textAlign: "center" }}>
                {t("drone.telemetry.heading")} <strong style={{ color: "#3d2f28" }}>{droneTelemetry.heading.toFixed(0)}°</strong> · {missionStatus === "running" ? t("drone.telemetry.inFlight") : missionStatus === "complete" ? t("drone.telemetry.complete") : t("drone.telemetry.standby")}
              </div>
            </>
          ) : (
            <div style={{ textAlign: "center", fontSize: 12, color: "#64748b", padding: "8px 6px", borderRadius: 6, background: "rgba(255,245,232,0.5)", border: "1px solid rgba(234, 88, 12, 0.12)" }}>
              <FloatEmoji>🛸</FloatEmoji> {t("drone.control.telemetryStandby")}
            </div>
          )}
        </TelemetryPanel>

        {droneTelemetry && hdopGateDegraded !== null && (
          <GnssGateBar $degraded={hdopGateDegraded}>
            <GnssDot $degraded={hdopGateDegraded} />
            <GnssText>
              <GnssStatusLabel $degraded={hdopGateDegraded}>
                {hdopGateDegraded ? t("drone.gnss.qualityDegraded") : t("drone.gnss.qualityOk")}
              </GnssStatusLabel>
              <GnssHdopBadge $degraded={hdopGateDegraded}>
                HDOP {droneTelemetry.hdop.toFixed(1)}
              </GnssHdopBadge>
            </GnssText>
          </GnssGateBar>
        )}

        <ManualActions>
          <ManualLabel>{t("drone.control.manualOverrides")}</ManualLabel>
          <ManualGrid>
            <DroneBtn $color="#348eda" onClick={() => handleQuickAction("takeoff", t("drone.actions.autoTakeoff"))} $disabled={hdopGateDegraded === true} style={{ fontSize: 11, padding: "8px 5px" }}>{t("drone.control.takeoff")}</DroneBtn>
            <DroneBtn $color="#27ae60" onClick={() => handleQuickAction("rescue", t("drone.actions.infraredRescue"))} style={{ fontSize: 11, padding: "8px 5px" }}>{t("drone.control.search")}</DroneBtn>
            <DroneBtn $color="#e67e22" onClick={() => handleQuickAction("drop", t("drone.actions.emergencyDrop"))} style={{ fontSize: 11, padding: "8px 5px" }}>{t("drone.control.supplyDrop")}</DroneBtn>
            <DroneBtn $color="#9b59b6" onClick={() => handleQuickAction("upload", t("drone.actions.upload"))} style={{ fontSize: 11, padding: "8px 5px" }}>{t("drone.control.upload")}</DroneBtn>
          </ManualGrid>
        </ManualActions>

        {/* ── Mission Log Section ── */}
        <div style={{ flex: 1, minHeight: 0, padding: "8px 15px 10px", display: "flex", flexDirection: "column" }}>
          <CardTitle style={{ marginBottom: 6, fontSize: 16, flexShrink: 0 }}>{t("drone.missionLog.title")}</CardTitle>
          <LogList ref={logRef} style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
            {logs.length === 0 ? (
              <EmptyState>
                <div style={{ fontSize: 20 }}><FloatEmoji>🛸</FloatEmoji></div>
                <div>{t("drone.missionLog.noData")}</div>
                <div style={{ fontSize: 11 }}>{t("drone.missionLog.useActions")}</div>
              </EmptyState>
            ) : (
              logs.map((log, i) => {
                const bracket = log.indexOf("[");
                const bracketEnd = log.indexOf("]", bracket);
                const hasTag = bracket >= 0 && bracketEnd > bracket;
                const tagLabel = hasTag ? log.slice(bracket + 1, bracketEnd) : null;
                const colorMap: Record<string, string> = { MISSION: "#348eda", DONE: "#22c55e", SUCCESS: "#22c55e", ABORT: "#ef4444", INFO: "#94a3b8" };
                const tagColor = tagLabel ? colorMap[tagLabel] || (tagLabel.length <= 2 ? "#e67e22" : "#94a3b8") : "#94a3b8";
                const time = log.split(": ")[0];
                let rest = log.split(": ").slice(1).join(": ");
                if (hasTag) rest = rest.replace(/\[.*?\]\s*/, "");
                return (
                  <LogItem key={i} style={{ padding: "3px 0", fontSize: 12 }}>
                    <LogTime>{time}</LogTime>
                    {tagLabel && <LogTag $color={tagColor}>{tagLabel}</LogTag>}
                    {rest}
                  </LogItem>
                );
              })
            )}
          </LogList>
        </div>
      </Card>
    </PanelShell>
  );
}
