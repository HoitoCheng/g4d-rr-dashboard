import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { Drone, ScanLine, Package, CloudUpload, CircleCheck } from "lucide-react";
import { useDroneStore } from "../stores/drone";
import styled from "styled-components";
import DroneConsole from "../panel/droneConsole";
import GnssPanel from "../panel/gnssPanel";
import { Card } from "@/pages/dashboard/components/contentLayout";

const GnssSideCard = styled(Card)`
  grid-area: 1 / 4 / 7 / 5;
  padding: 0;

  @media (max-width: 1100px) {
    display: none;
  }
`;

const FlightBar = styled.div`
  grid-area:1/1/7/5; align-self:start; justify-self:center;
  margin-inline-start:416px; margin-inline-end:calc(25% - 15px);
  position:relative; z-index:15; display:flex; gap:16px; align-items:center;
  background:#15343e; color:white; padding:12px 16px 14px; border-radius:6px;
  box-shadow:0 2px 5px #12282e26; font-size:13px; overflow:hidden;
  svg {color:#82ebd5; flex-shrink:0}
  strong {display:flex;align-items:center;gap:8px}
  b {min-width:4ch;text-align:end}
  span {min-width:5ch;text-align:end;white-space:nowrap}
  span:last-of-type {min-width:8ch}
  i {position:absolute; bottom:0; inset-inline-start:0; height:3px;background:#6ce0cc}
  @media(max-width:1100px) {
    margin:0; margin-inline-start:436px;
  }
  @media(max-width:820px), (min-width:1101px) and (max-width:1200px){gap:8px; padding:10px; font-size:12px; span:last-of-type{display:none}}
  @media(min-width:651px) and (max-width:760px){span{display:none} margin-inline-start:428px}
  @media(max-width:650px){margin:0;span:last-of-type{display:inline}}
  @media(max-width:380px){span:last-of-type{display:none}}
`;

const phases = {
  preview: [Drone, "drone.telemetry.standby"],
  takeoff: [Drone, "drone.telemetry.inFlight"],
  rescue: [ScanLine, "drone.control.search"],
  drop: [Package, "drone.control.supplyDrop"],
  upload: [CloudUpload, "drone.control.upload"],
} as const;

function FlightStatus() {
  const { t } = useTranslation();
  const action = useDroneStore(s => s.droneAction);
  const progress = useDroneStore(s => s.actionProgress);
  const data = useDroneStore(s => s.droneTelemetry);
  const phase = action?.split("-")[0] as keyof typeof phases;
  if (!phases[phase]) return null;
  const [Icon, label] = progress === 100 ? [CircleCheck, "drone.telemetry.complete"] as const : phases[phase];
  return <FlightBar>
    <strong><Icon size={18} aria-hidden/>{t(label)}</strong>
    {phase !== "preview" && <b>{progress}%</b>}
    {data && <>
      <span title={t("drone.telemetry.altitude")}>{data.alt} m</span>
      <span title={t("drone.telemetry.speed")}>{data.speed.toFixed(1)} m/s</span>
    </>}
    <i style={{width:progress+"%"}}/>
  </FlightBar>;
}

export default function DroneLayout() {
  return (
    <Fragment key="drone">
      <DroneConsole />
      <FlightStatus />
      <GnssSideCard>
        <GnssPanel />
      </GnssSideCard>
    </Fragment>
  );
}
