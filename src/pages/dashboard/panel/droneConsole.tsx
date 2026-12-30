import { panelSurface } from "@/styles/panelStyles";
import { useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { useDroneStore } from "../stores/drone";
import { useDisasterStore } from "../stores/disaster";
import { planMission, type MissionPlan } from "@/services/pathPlanningService";
import { Drone, Satellite } from "lucide-react";

type MissionStatus = "idle" | "planned" | "running" | "complete" | "aborted";

interface MissionStep {
  id: string;
  label: string;
  detail: string;
  action?: "takeoff" | "rescue" | "drop" | "upload";
  duration: number;
}

const Card = styled.div`
  ${panelSurface}
  box-sizing: border-box;
  overflow-y: auto;
  > * { flex-shrink: 0; }
  padding: 0;
  z-index: 9999;
`;

const CardTitle = styled.div`
  font-size: 20px;
  font-weight: 700;
  color: #223238;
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

const DroneBtn = styled.button.attrs<{ $disabled?: boolean; $danger?: boolean }>(props => ({
  disabled: props.$disabled
}))`
  background: white; color: #263b40; font-weight: 600;
  border: 1px solid #cad5d8; border-radius: 5px; cursor: pointer;
  ${p => p.$danger && "color:#ae312e;border-color:#cf817e;"}
  &:hover:enabled { background: #edf3f4; }
  &:disabled { color: #69787d; background: #f2f5f6; border-color:#dde5e7; cursor:not-allowed; }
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
`;

const GnssDot = styled.div<{ $degraded: boolean }>`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: ${({ $degraded }) => $degraded ? "#ef4444" : "#22c55e"};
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
  font-size: 12px;
  font-weight: 600;
  color: ${({ $degraded }) => $degraded ? "#b91c1c" : "#166534"};
  font-family: monospace;
`;

const LogList = styled.div`
  font-size: 13px;
`;

const LogItem = styled.div`
  padding: 6px 0; border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  color: #223238; line-height: 1.5; font-weight: 500;
`;

const LogTime = styled.span`
  color: #64748b; margin-right: 4px; font-weight: 600;
`;

const LogTag = styled.span<{ $color: string }>`
  display: inline-block; padding: 0 6px; border-radius: 3px;
  font-size: 12px; font-weight: 600; color: #fff;
  background: ${({ $color }) => $color}; margin-right: 4px;
`;

const TeleItem = ({ label, value }: { label: string; value: string }) => (
  <div style={{ background: "#f3f6f7", borderRadius: 4, padding: "8px 10px", textAlign: "center", border: "1px solid #dde5e7" }}>
    <div style={{ fontSize: 10, color: "#64748b", fontWeight: 600, marginBottom: 2 }}>{label}</div>
    <div style={{ fontSize: 18, fontWeight: 700, color: "#223238", fontFamily: "monospace" }}>{value}</div>
  </div>
);

const EmptyState = styled.div`
  flex: 1; display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  color: #94a3b8; font-size: 14px; gap: 8px;
`;

const MissionBrief = styled.div`
  padding: 20px;
  border-bottom: 1px solid #dde5e7;
`;

const MissionTitle = styled.div`
  font-size: 12px;
  font-weight: 600;
  color: #47636c;
  margin-bottom: 8px;
`;

const TargetName = styled.div`
  font-size: 18px;
  font-weight: 600;
  color: #223238;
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
  padding-block: 4px;
  color: ${p=>p.$tone==="warn" ? "#a83b09" : p.$tone==="ok" ? "#146751" : "#223238"};
`;

const CellLabel = styled.div`
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  margin-bottom: 3px;
`;

const CellValue = styled.div`
  font-size: 14px; font-weight: 600; overflow-wrap: anywhere;
`;

const ConfidenceStrip = styled.div`
  display: flex; flex-wrap: wrap; gap: 4px 12px;
  margin-top: 12px; padding-top: 12px; border-top: 1px solid #dde5e7;
`;

const ConfidenceBadge = styled.span<{ $kind: "real" | "derived" | "simulated" }>`
  font-size: 12px; color: ${p=>p.$kind==="simulated" ? "#a43e08" : "#52646b"};
`;

const ActionDeck = styled.div`
  padding: 16px 20px;
  border-bottom: 1px solid #dde5e7;
`;

const PrimaryMissionButton = styled.button`
  width:100%; min-height:44px; border:0; border-radius:5px;
  background:#b74108; color:white; font-size:15px; font-weight:600;
  cursor:pointer;
  &:hover:enabled {background:#973505}
  &:disabled {background:#e6edef; color:#475a61; cursor:not-allowed}
`;

const ControlRow = styled.div`
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  gap: 6px;
  margin-top: 7px;
`;

const StageRail = styled.div`
  padding: 16px 20px;
  border-bottom: 1px solid #dde5e7;
`;

const StageTitle = styled.summary`
  font-size:13px; font-weight:600; color:#334c56;
  cursor:pointer; margin-bottom:12px;
`;

const StageGrid = styled.div`
  display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;
`;

const StageItem = styled.div<{ $state: "done" | "active" | "pending" }>`
  color:${p=>p.$state==="done"?"#146751":p.$state==="active"?"#b74108":"#53666c"};
  border-top:4px solid ${p=>p.$state==="pending"?"#dce5e7":"currentColor"};
  padding-top:8px;
  text-align:center;
`;

const StageList = styled.ol`
  font-size:13px; line-height:1.6; padding-inline-start:20px;
  li[aria-current=step] {color:#a83906;font-weight:600;}
`;

const TelemetryPanel = styled.div`
  padding: 16px 20px;
  border-bottom: 1px solid #dde5e7;
`;

const ManualActions = styled.div`
  padding: 16px 20px;
  border-bottom: 1px solid #dde5e7;
`;

const ManualLabel = styled.div`
  font-size: 12px;
  font-weight: 600;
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
  width: 416px;
  @media(max-width:650px) {align-self:end;height:54%;}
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

function clearFlight() {
  useDroneStore.setState({
    droneAction:null, missionTarget:null, droneTelemetry:null, actionProgress:0, droneAnimDone:false,
  });
  const state = useDisasterStore.getState();
  const selected = state.events.find(e => e.id === state.selectedDisasterId);
  if (selected && (selected.lat !== state.gnssLocation.lat || selected.lng !== state.gnssLocation.lng)) {
    void state.fetchGnssStatus(selected.lat, selected.lng);
  }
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

  const lockedTarget = useDroneStore(s => s.missionTarget);
  const targetEvent = useMemo(() => {
    if (lockedTarget) return lockedTarget;
    const selected = events.find((e) => e.id === selectedDisasterId);
    if (selected) return selected;
    const high = events.filter((e) => e.riskLevel === "High");
    return high.length > 0 ? high[0] : events[0];
  }, [events, selectedDisasterId, lockedTarget]);

  const gnssLocation = useDisasterStore(s => s.gnssLocation);
  useEffect(() => {
    if (targetEvent && (targetEvent.lat !== gnssLocation.lat || targetEvent.lng !== gnssLocation.lng)) {
      void useDisasterStore.getState().fetchGnssStatus(targetEvent.lat, targetEvent.lng);
    }
  }, [targetEvent, gnssLocation.lat, gnssLocation.lng]);

  const missionPlan = useMemo(() => {
    if (!targetEvent) return null;
    return planMission({ lat: targetEvent.lat, lng: targetEvent.lng });
  }, [targetEvent]);

  const gnssPrefix = useMemo(() => {
    if (!gnssStatus) return t("gnss.noFix");
    return `Galileo ${gnssStatus.visibleCount}/${gnssStatus.totalCount} | ${gnssStatus.fixType} | GDOP ${gnssStatus.gdop.toFixed(1)}`;
  }, [gnssStatus, t]);

  const hdopGateDegraded = useMemo(() => {
    if (!droneTelemetry) return null; // no telemetry yet → no gate
    return droneTelemetry.hdop >= 2;
  }, [droneTelemetry]);

  const missionReady = Boolean(targetEvent && missionPlan && (!gnssStatus || gnssStatus.visibleCount >= 4));

  const [missionStatus, setMissionStatus] = useState<MissionStatus>("idle");
  const [missionStepIdx, setMissionStepIdx] = useState(-1);
  const [autoQuickRunning, setAutoQuickRunning] = useState(false);
  useEffect(() => () => { clearFlight(); }, []);

  const addLog = (msg: string, tag?: { label: string; color: string }) => {
    const ts = new Date().toLocaleString();
    setLogs((prev) => [...prev, `${ts}: ${tag ? `[${tag.label}] ` : ""}${msg}`]);
    setTimeout(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; }, 50);
  };

  // Core mission automation
  useEffect(() => {
    if (missionStatus !== "running" || missionStepIdx < 0 || missionStepIdx >= MISSION_STEPS.length) return;
    const step = MISSION_STEPS[missionStepIdx];
    addLog(`[${missionStepIdx + 1}/${MISSION_STEPS.length}] ${step.label}`, { label: (missionStepIdx + 1).toString(), color: "#e67e22" });
    addLog(`  ${step.detail}`);
    if (step.action) {
      setDroneAnimDone(false);
      setDroneAction(`${step.action}-${autoQuickRunning ? "quick-" : ""}${Date.now()}`);
    } else {
      const timer = setTimeout(() => advanceStep(step.label, missionStepIdx), step.duration);
      return () => clearTimeout(timer);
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
    addLog(`${label} complete`, { label: "DONE", color: "#22c55e" });
    if (idx + 1 < MISSION_STEPS.length) setMissionStepIdx(idx + 1);
    else {
      setAutoQuickRunning(false);
      setMissionStatus("complete");
      addLog(t("drone.mission.complete"), { label: "SUCCESS", color: "#22c55e" });
      addLog(t("drone.mission.synced"));
    }
  }

  const runMission = () => {
    if (missionStatus === "running") return;
    useDroneStore.setState({ missionTarget: targetEvent, droneTelemetry:null });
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
    clearFlight();
    setAutoQuickRunning(false);
    setMissionStatus("aborted");
    setMissionStepIdx(-1);
    addLog(t("drone.mission.aborted"), { label: "ABORT", color: "#ef4444" });
  };

  const resetMission = () => {
    clearFlight();
    setAutoQuickRunning(false);
    setMissionStatus("idle");
    setMissionStepIdx(-1);
    addLog(t("drone.mission.reset"));
  };

  const handleQuickAction = (action: string, label: string) => {
    if (missionStatus === "running") return;
    setMissionStatus("idle");
    setMissionStepIdx(-1);
    useDroneStore.setState({missionTarget:targetEvent});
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
    useDroneStore.setState({ missionTarget:targetEvent, droneTelemetry:null, droneAnimDone:false });
    setMissionStatus("running");
    setMissionStepIdx(MISSION_STEPS.findIndex(step => step.action === "takeoff"));
    addLog(t("drone.mission.autoQuickStart"), { label: "AUTO", color: "#348eda" });
  };

  return (
    <PanelShell>
      <Card style={{ height: "100%", display: "flex", flexDirection: "column", gap: 0 }}>
        <MissionBrief>
          <MissionTitle>{t("drone.control.title")}</MissionTitle>
          {targetEvent && missionPlan ? (
            <>
              <TargetName>{t("report.types."+targetEvent.type, targetEvent.type)} · {targetEvent.location}</TargetName>
              <TargetMeta>
                {t("drone.control.launchMeta", {
                  name: missionPlan.sortieLaunchName,
                  country: missionPlan.sortieLaunchCountry,
                })}
              </TargetMeta>
              <ReadinessGrid>
                <ReadinessCell $tone="real">
                  <CellLabel>{t("drone.control.liveSignal")}</CellLabel>
                  <CellValue>{targetEvent.source === "Mock" ? t("missionSummary.demoData") : targetEvent.source}</CellValue>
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
                {targetEvent.source === "Mock"
                  ? <ConfidenceBadge $kind="simulated">{t("missionSummary.demoData")}</ConfidenceBadge>
                  : <ConfidenceBadge $kind="real">{t("drone.control.realEonet")}</ConfidenceBadge>}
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
            disabled={!targetEvent || missionStatus === "running" || hdopGateDegraded === true}
          >
            {missionStatus === "running" ? t("drone.control.missionRunning") : missionStatus === "complete" ? t("drone.control.missionComplete") : t("drone.control.runFullMission")}
          </PrimaryMissionButton>
          <ControlRow>
            <DroneBtn onClick={runAutoQuickMission} $disabled={!targetEvent || autoQuickRunning || missionStatus === "running" || hdopGateDegraded === true} style={{ fontSize: 12, padding: "9px 6px" }}>
              {autoQuickRunning ? t("drone.control.autoRunning") : t("drone.control.autoQuick")}
            </DroneBtn>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              <DroneBtn $danger onClick={abortMission} $disabled={missionStatus !== "running"} style={{ fontSize: 12, padding: "9px 6px" }}>{t("drone.control.abort")}</DroneBtn>
              <DroneBtn onClick={resetMission} style={{ fontSize: 12, padding: "9px 6px" }}>{t("drone.control.reset")}</DroneBtn>
            </div>
          </ControlRow>
          {gnssStatus && <div style={{ fontSize: 12, color: "#64748b", textAlign: "center", marginTop: 7 }}><Satellite size={14} style={{verticalAlign:"middle"}}/> {gnssPrefix}</div>}
        </ActionDeck>

        <StageRail>
          <details>
            <StageTitle>{t("drone.control.missionStages")}</StageTitle>
            <StageList>
              {MISSION_STEPS.map((step,index)=><li key={step.id}
                aria-current={missionStatus==="running" && index===missionStepIdx ? "step" : undefined}>
                {step.label}
              </li>)}
            </StageList>
          </details>
          <StageGrid>
            {MISSION_STEPS.map((step, index) => {
              const state = missionStatus === "complete" || index < missionStepIdx
                ? "done"
                : index === missionStepIdx && missionStatus === "running"
                  ? "active"
                  : "pending";
              return (
                <StageItem title={step.label} aria-current={state==="active"?"step":undefined} key={step.id} $state={state}>
                  <strong style={{fontSize:12}}>{state === "done" ? "✓" : index + 1}</strong>
                </StageItem>
              );
            })}
          </StageGrid>
          {missionStatus==="running" && MISSION_STEPS[missionStepIdx] && (
            <TargetMeta role="status">
              <strong>{MISSION_STEPS[missionStepIdx].label}</strong> · {MISSION_STEPS[missionStepIdx].detail}
            </TargetMeta>
          )}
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
                {t("drone.telemetry.heading")} <strong style={{ color: "#223238" }}>{droneTelemetry.heading.toFixed(0)}°</strong> · {missionStatus === "running" ? t("drone.telemetry.inFlight") : missionStatus === "complete" ? t("drone.telemetry.complete") : t("drone.telemetry.standby")}
              </div>
            </>
          ) : (
            <div style={{ textAlign: "center", fontSize: 12, color: "#64748b", padding: "8px 6px", borderRadius: 6, background: "#f3f6f7", border: "1px solid #dde5e7" }}>
              <Drone size={16} style={{verticalAlign:"middle"}}/> {t("drone.control.telemetryStandby")}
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
          <ManualGrid inert={missionStatus === "running"}>
            <DroneBtn onClick={() => handleQuickAction("takeoff", t("drone.actions.autoTakeoff"))} $disabled={hdopGateDegraded === true} style={{ fontSize: 11, padding: "8px 5px" }}>{t("drone.control.takeoff")}</DroneBtn>
            <DroneBtn onClick={() => handleQuickAction("rescue", t("drone.actions.infraredRescue"))} style={{ fontSize: 11, padding: "8px 5px" }}>{t("drone.control.search")}</DroneBtn>
            <DroneBtn onClick={() => handleQuickAction("drop", t("drone.actions.emergencyDrop"))} style={{ fontSize: 11, padding: "8px 5px" }}>{t("drone.control.supplyDrop")}</DroneBtn>
            <DroneBtn onClick={() => handleQuickAction("upload", t("drone.actions.upload"))} style={{ fontSize: 11, padding: "8px 5px" }}>{t("drone.control.upload")}</DroneBtn>
          </ManualGrid>
        </ManualActions>

        {/* ── Mission Log Section ── */}
        <div style={{ flex: "1 0 160px", padding: "8px 15px 10px", display: "flex", flexDirection: "column" }}>
          <CardTitle style={{ marginBottom: 6, fontSize: 16, flexShrink: 0 }}>{t("drone.missionLog.title")}</CardTitle>
          <LogList ref={logRef} style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
            {logs.length === 0 ? (
              <EmptyState>
                <div style={{ fontSize: 20 }}><Drone size={16} style={{verticalAlign:"middle"}}/></div>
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
