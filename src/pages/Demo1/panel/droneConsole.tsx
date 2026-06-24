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
  background: rgba(255, 245, 232, 0.65);
  border: 1px solid rgba(255, 145, 0, 0.3);
  backdrop-filter: blur(4px);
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

export default function DroneConsole() {
  const { t } = useTranslation();

  const MISSION_STEPS: MissionStep[] = useMemo(() => [
    { id: "intake", label: t("drone.mission.intake") as string, detail: t("drone.mission.intakeDetail") as string, duration: 800 },
    { id: "gates", label: t("drone.mission.gates") as string, detail: t("drone.mission.gatesDetail") as string, duration: 900 },
    { id: "plan", label: t("drone.mission.plan") as string, detail: t("drone.mission.planDetail") as string, duration: 700 },
    { id: "launch", label: t("drone.mission.launch") as string, action: "takeoff", detail: t("drone.mission.launchDetail") as string, duration: 1400 },
    { id: "detect", label: t("drone.mission.detect") as string, action: "rescue", detail: t("drone.mission.detectDetail") as string, duration: 1200 },
    { id: "deliver", label: t("drone.mission.deliver") as string, action: "drop", detail: t("drone.mission.deliverDetail") as string, duration: 1000 },
    { id: "sync", label: t("drone.mission.sync") as string, action: "upload", detail: t("drone.mission.syncDetail") as string, duration: 600 },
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
  const gnssStatus = useDisasterStore((s) => s.gnssStatus);
  const setDroneAnimDone = (v: boolean) => useDroneStore.setState({ droneAnimDone: v });

  const targetEvent = useMemo(() => {
    const high = events.filter((e) => e.riskLevel === "High");
    return high.length > 0 ? high[0] : events[0];
  }, [events]);

  const gnssPrefix = useMemo(() => {
    if (!gnssStatus) return t("gnss.noFix");
    return `Galileo ${gnssStatus.visibleCount}/30 | ${gnssStatus.fixType} | GDOP ${gnssStatus.gdop.toFixed(1)}`;
  }, [gnssStatus, t]);

  const hdopGateDegraded = useMemo(() => {
    if (!droneTelemetry) return null; // no telemetry yet → no gate
    return droneTelemetry.hdop >= 2;
  }, [droneTelemetry]);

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

    if (targetEvent) {
      const plan: MissionPlan = planMission({ lat: targetEvent.lat, lng: targetEvent.lng });
      addLog(t("drone.mission.initiated"), { label: "MISSION", color: "#348eda" });
      addLog(t("drone.mission.disaster", { type: targetEvent.type, location: targetEvent.location }));
      addLog(t("drone.mission.hub", { name: plan.hub.name, country: plan.hub.country }));
      addLog(t("drone.mission.distance", { distance: plan.totalDistanceKm, eta: plan.estimatedFlightTimeMin }));
      addLog(t("drone.mission.fuel", { fuel: plan.fuelConsumptionPercent, alt: plan.optimalAltitudeM }));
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
    <div style={{ gridArea: "1 / 1 / 7 / 2", position: "relative", overflow: "visible" }}>
      <Card style={{ height: "100%", display: "flex", flexDirection: "column", gap: 0 }}>
        {/* ── Telemetry Section ── */}
        <div style={{ flex: 1, minHeight: 0, overflow: "hidden", padding: "10px 15px 8px", borderBottom: "1px solid rgba(255,145,0,0.15)", display: "flex", flexDirection: "column" }}>
          <CardTitle style={{ marginBottom: 8, fontSize: 18, flexShrink: 0 }}>{t("drone.telemetry.title")}</CardTitle>
          <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "flex-start", overflowY: "auto" }}>
            {droneTelemetry ? (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5 }}>
                  <TeleItem label={t("drone.telemetry.latitude")} value={`${droneTelemetry.lat.toFixed(4)}°`} />
                  <TeleItem label={t("drone.telemetry.longitude")} value={`${droneTelemetry.lng.toFixed(4)}°`} />
                  <TeleItem label={t("drone.telemetry.altitude")} value={`${droneTelemetry.alt.toFixed(0)} m`} />
                  <TeleItem label={t("drone.telemetry.speed")} value={`${droneTelemetry.speed.toFixed(1)} m/s`} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6, padding: "8px 12px", background: "rgba(255,245,232,0.5)", borderRadius: 6, border: "1px solid rgba(234, 88, 12, 0.12)" }}>
                  <div style={{ position: "relative", width: 36, height: 36, flexShrink: 0 }}>
                    <div style={{ width: 36, height: 36, borderRadius: "50%", border: "2px solid rgba(234, 88, 12, 0.25)", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.4)" }}>
                      <div style={{ position: "absolute", top: 2, fontSize: 8, color: "#ef4444", fontWeight: 700 }}>N</div>
                      <div style={{ width: 2, height: 16, background: "#ea580c", borderRadius: 1, transform: `rotate(${droneTelemetry.heading}deg)`, transformOrigin: "center center", position: "absolute", bottom: 10 }} />
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#3d2f28", zIndex: 1 }} />
                    </div>
                  </div>
                  <div style={{ flex: 1, fontSize: 14, color: "#3d2f28" }}>
                    <strong style={{ fontSize: 18 }}>{droneTelemetry.heading.toFixed(0)}°</strong> {t("drone.telemetry.heading")}
                  </div>
                  <div style={{ fontSize: 13, color: "#64748b", fontWeight: 500 }}>
                    {missionStatus === "running" ? <FloatEmoji>✈️</FloatEmoji> : <FloatEmoji>🛸</FloatEmoji>}{" "}{missionStatus === "running" ? t("drone.telemetry.inFlight") : missionStatus === "complete" ? t("drone.telemetry.complete") : t("drone.telemetry.standby")}
                  </div>
                </div>
              </>
            ) : (
              <div style={{ textAlign: "center", fontSize: 12, color: "#64748b" }}>
                <FloatEmoji>🛸</FloatEmoji> {t("drone.telemetry.droneStandby")} — {t("drone.telemetry.telemetryNote")}
              </div>
            )}
          </div>
        </div>

        {/* ── GNSS Quality Gate ── */}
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

        {/* ── Quick Actions Section ── */}
        <div style={{ flex: 1, minHeight: 0, padding: "10px 15px 8px", borderBottom: "1px solid rgba(255,145,0,0.15)", display: "flex", flexDirection: "column" }}>
          <CardTitle style={{ marginBottom: 8, fontSize: 16, flexShrink: 0 }}>{t("drone.quickActions.title")}</CardTitle>
          <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "flex-start", overflowY: "auto" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
              <DroneBtn $color="#348eda" onClick={() => handleQuickAction("takeoff", t("drone.actions.autoTakeoff"))} $disabled={hdopGateDegraded === true} style={{ flex: "1 1 calc(50% - 2.5px)", fontSize: 13, padding: "10px 6px" }}>{t("drone.quickActions.autoTakeoff")}</DroneBtn>
              <DroneBtn $color="#27ae60" onClick={() => handleQuickAction("rescue", t("drone.actions.infraredRescue"))} style={{ flex: "1 1 calc(50% - 2.5px)", fontSize: 13, padding: "10px 6px" }}>{t("drone.quickActions.infraredRescue")}</DroneBtn>
              <DroneBtn $color="#e67e22" onClick={() => handleQuickAction("drop", t("drone.actions.emergencyDrop"))} style={{ flex: "1 1 calc(50% - 2.5px)", fontSize: 13, padding: "10px 6px" }}>{t("drone.quickActions.supplyDrop")}</DroneBtn>
              <DroneBtn $color="#9b59b6" onClick={() => handleQuickAction("upload", t("drone.actions.upload"))} style={{ flex: "1 1 calc(50% - 2.5px)", fontSize: 13, padding: "10px 6px" }}>{t("drone.quickActions.uploadData")}</DroneBtn>
            </div>
            <div style={{ display: "flex", gap: 5, marginTop: 8 }}>
              <DroneBtn $color="#f59e0b" onClick={runAutoQuickMission} $disabled={autoQuickRunning || missionStatus === "running" || hdopGateDegraded === true} style={{ flex: 1, fontSize: 13, padding: "10px 6px" }}>
                {autoQuickRunning ? t("drone.quickActions.autoQuickRunning") : t("drone.quickActions.autoQuickMission")}
              </DroneBtn>
            </div>
            <div style={{ display: "flex", gap: 5, marginTop: 6 }}>
              <DroneBtn $color="#22c55e" onClick={runMission} $disabled={missionStatus === "running" || hdopGateDegraded === true} style={{ flex: 1, fontSize: 13, padding: "10px 6px" }}>
                {missionStatus === "running" ? t("drone.quickActions.running") : t("drone.quickActions.runMission")}
              </DroneBtn>
              <DroneBtn $color="#ef4444" onClick={abortMission} $disabled={missionStatus !== "running"} style={{ flex: 1, fontSize: 13, padding: "10px 6px" }}>{t("drone.quickActions.abort")}</DroneBtn>
              <DroneBtn $color="#94a3b8" onClick={resetMission} style={{ flex: 1, fontSize: 13, padding: "10px 6px" }}>{t("drone.quickActions.reset")}</DroneBtn>
            </div>
            {missionStatus === "complete" && <div style={{ fontSize: 13, color: "#15803d", textAlign: "center", fontWeight: 600, marginTop: 6 }}>{t("drone.quickActions.missionComplete")}</div>}
            {gnssStatus && <div style={{ fontSize: 12, color: "#64748b", textAlign: "center", marginTop: 6 }}><FloatEmoji>📡</FloatEmoji> {gnssPrefix}</div>}
          </div>
        </div>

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
    </div>
  );
}
