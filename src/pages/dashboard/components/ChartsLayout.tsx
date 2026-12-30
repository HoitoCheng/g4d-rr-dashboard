import { lazy, Suspense, useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import { ArrowRight, ChevronDown, ChevronUp, PanelLeft, Crosshair, PanelLeftClose, Drone } from "lucide-react";
import { useDashboardViewStore } from "../stores/dashboardView";
import { useDisasterStore } from "../stores/disaster";
import { useDroneStore } from "../stores/drone";
import { getRiskCounts } from "@/disasterData";
import { planMission } from "@/services/pathPlanningService";
import DisasterList from "../panel/disasterList";
import { SkeletonCard } from "./Skeleton";

const Trend = lazy(() => import("../panel/chart7"));
const Environment = lazy(() => import("../panel/chart4"));
const Land = lazy(() => import("../panel/chart5"));

const Pane = styled.aside`
  grid-area:1 / 1 / 7 / 5; align-self:start; justify-self:start;
  pointer-events:auto; z-index:20; background:white; color:#223238;
  width:min(340px,100%); max-height:100%; overflow:auto;
  box-sizing:border-box; font-size:14px; font-variant-numeric:tabular-nums;
  border:1px solid #d2dcde; border-radius:8px; box-shadow:0 2px 6px #14282e18;
  h2 {font-size:14px; margin:0 0 12px; font-weight:650}
  section {padding:16px; border-top:1px solid #e4e9ea}
  button {font:inherit; color:inherit; cursor:pointer; border:0; background:none}
  button:hover {background:#f2f6f6}
  .tabs {display:flex; align-items:center; gap:8px; padding:0 8px}
  .tabs button {height:48px; display:flex; align-items:center; padding:0 8px; font-weight:600}
  .tabs button:last-child {margin-inline-start:auto}
  .tabs [aria-pressed=true] {color:#bd4808;box-shadow:inset 0 -3px #ea580c}
  .track {height:6px; background:#edf1f2; display:flex; gap:2px; border-radius:3px; overflow:hidden}
  .key {display:flex; justify-content:space-between; gap:6px; flex-wrap:wrap; margin-top:12px;font-size:13px}
  .key span {display:grid;grid-template-columns:auto 1fr;align-items:center;color:#52646b}
  .key b {grid-column:1/-1;grid-row:1;font-size:22px;font-weight:600;line-height:1.35;color:#192c31}
  .key i, .place i {display:inline-block;width:8px;height:8px;border-radius:50%;margin-inline-end:6px}
  .type {display:grid;grid-template-columns:36% 1fr 32px;gap:6px;align-items:center;margin-top:12px;font-size:13px}
  .type b {text-align:end}
  .place {display:grid; grid-template-columns:1fr auto 16px; align-items:center;gap:8px;
    text-align:start; width:100%;padding:12px 16px; border-top:1px solid #edf0f1}
  .place span {display:flex;align-items:center;overflow-wrap:anywhere}
  .place i {flex-shrink:0}
  .place svg {color:#64777e}
  .place:not([aria-current=true],:hover,:focus-visible) svg {visibility:hidden}
  .place[aria-current=true] svg {color:inherit}
  .places {padding:16px 0 0}
  .places h2 {padding-inline:16px}
  .tabs {position:sticky;top:0;background:white;z-index:1;box-shadow:0 1px #e4e9ea}
  .tabs + section{border-top:none}
  .place small {color:#53666c}
  .place[aria-current=true] {color:#a83906;background:#fff3ea;font-weight:600}
  .locations {max-height:268px; overflow:auto}
  .plot {height:194px}
  @media(max-width:800px){width:min(340px,100%);max-height:calc(100% - 58px);margin-top:54px}
`;

const Mission = styled(Pane)`
  justify-self:end; width:min(296px,100%);margin:0;
  .summary {display:flex;align-items:center;gap:8px;width:100%;min-height:48px;padding:12px 16px;font-weight:600}
  .summary svg:first-child {color:#d7500a}
  .summary svg:last-child {margin-inline-start:auto}
  section {padding:16px}
  h2 {font-size:17px;line-height:1.35;overflow-wrap:anywhere;margin-bottom:4px}
  small {color:#53666c;font-size:13px}
  .coords {display:flex;align-items:center;gap:8px;margin-top:8px;color:#47636c;font:12px/1.5 ui-monospace,monospace}
  dl {border-block:1px solid #e4e9ea;padding-block:12px}
  &:dir(rtl) .launch svg {transform:scaleX(-1)}
  dl {display:grid;grid-template-columns:auto 1fr;gap:12px;font-size:13px;margin:16px 0}
  dt {color:#53666c}
  dd {margin:0;text-align:end;font-weight:600;overflow-wrap:anywhere}
  .launch {border-radius:6px;color:white;background:#b74108;display:flex;align-items:center;
    justify-content:center;gap:8px;width:100%;padding:12px;font-weight:600}
  .launch:hover {background:#ae3d06}
  @media(max-width:800px){width:min(280px,calc(100% - 52px));max-height:100%}
`;

const Toggle = styled.button`
  grid-area:1 / 1 / 7 / 5;align-self:start;justify-self:start;z-index:21;
  display:grid;place-items:center;width:42px;height:42px;cursor:pointer;pointer-events:auto;
  background:white;color:#263b40;border-radius:6px;border:1px solid #d2dcde;
`;

const riskColors = {High:"#ce4139", Medium:"#e58a1c", Low:"#188466"};
const levels = ["High","Medium","Low"] as const;

function formatEta(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

export default function ChartsLayout() {
  const { t } = useTranslation();
  const disasterPanel = useDashboardViewStore((s) => s.disasterPanel);
  const [analysis,setAnalysis] = useState(false);
  const [collapsed,setCollapsed] = useState(() => window.innerWidth <= 800);
  const [expanded,setExpanded] = useState(() => window.innerWidth > 800);
  const events = useDisasterStore((s) => s.events);
  const selectedDisasterId = useDisasterStore((s) => s.selectedDisasterId);
  const gnssStatus = useDisasterStore((s) => s.gnssStatus);
  const counts = getRiskCounts(events);
  const types = useMemo(() => {
    const result = new Map<string,number>();
    for (const e of events) result.set(e.type,(result.get(e.type) ?? 0)+1);
    return [...result].sort((a,b)=>b[1]-a[1]);
  },[events]);
  const locations = useMemo(() => [...events].sort((a,b)=>
    (a.envIndex ?? 100)-(b.envIndex ?? 100)).slice(0,15),[events]);

  const priorityEvent = useMemo(() => {
    const selected = events.find((event) => event.id === selectedDisasterId);
    if (selected) return selected;
    return [...events].sort((a, b) => {
      const score = { High: 3, Medium: 2, Low: 1 };
      const riskDelta = (score[b.riskLevel] ?? 0) - (score[a.riskLevel] ?? 0);
      if (riskDelta !== 0) return riskDelta;
      return (a.envIndex ?? 100) - (b.envIndex ?? 100);
    })[0] ?? null;
  }, [events, selectedDisasterId]);

  const priorityPlan = useMemo(() => {
    if (!priorityEvent) return null;
    return planMission({ lat: priorityEvent.lat, lng: priorityEvent.lng });
  }, [priorityEvent]);

  const openDroneConsole = () => {
    useDashboardViewStore.setState({ mode: true, disasterPanel: false, projectIntro: false });
    useDroneStore.setState({ drone: true });
  };

  const panelName = t("charts.overview");
  return <>
    {disasterPanel ? (
      <Pane style={{height:"100%",width:"min(420px,100%)",margin:0,maxHeight:"100%"}}><DisasterList /></Pane>
    ) : collapsed ? (
      <Toggle title={panelName} aria-label={panelName} onClick={()=>{
        setCollapsed(false);
        if(window.innerWidth<=800) setExpanded(false);
      }}><PanelLeft size={20}/></Toggle>
    ) : (
      <Pane>
        <div className="tabs">
          <button aria-pressed={!analysis} onClick={()=>setAnalysis(false)}>{panelName}</button>
          <button aria-pressed={analysis} onClick={()=>setAnalysis(true)}>{t("charts.analysis")}</button>
          <button title={t("charts.hide")} aria-label={t("charts.hide")} onClick={()=>setCollapsed(true)}><PanelLeftClose size={18}/></button>
        </div>
        {analysis ? <Suspense fallback={<SkeletonCard/>}>
          <section><h2>{t("charts.monthlyTrend")} · {t("missionSummary.simulation")}</h2><div className="plot"><Trend/></div></section>
          <section><h2>{t("charts.environmentIndex")}</h2><div className="plot"><Environment/></div></section>
          <section><h2>{t("charts.landDegradation")}</h2><div className="plot"><Land/></div></section>
        </Suspense> : <>
          <section>
            <h2>{t("charts.riskLevel")}</h2>
            <div className="key">{levels.map(l=><span key={l}><i style={{background:riskColors[l]}}/>{t("charts."+l)} <b>{counts[l]}</b></span>)}</div>
            <div className="track" style={{marginTop:12}}>{levels.map(l=>counts[l]>0 && <i key={l} style={{flex:counts[l],background:riskColors[l]}}/>)}</div>
          </section>
          <section>
            <h2>{t("charts.disastersByType")}</h2>
            {types.map(([name,n])=><div key={name} className="type">
              <span>{t("report.types."+name, name)}</span><div className="track"><i style={{width:n/events.length*100+"%",background:"#437887"}}/></div><b>{n}</b>
            </div>)}
          </section>
          <section className="places">
            <h2>{t("charts.criticalLocations")}</h2>
            <div className="locations">{locations.map(e=><button key={e.id} className="place" aria-current={e.id===selectedDisasterId}
              onClick={()=>{
                useDisasterStore.setState({selectedDisasterId:e.id,autoNavigate:true});
                void useDisasterStore.getState().fetchGnssStatus(e.lat,e.lng);
                if(window.innerWidth<=800) setCollapsed(true);
              }}>
              <span><i style={{background:riskColors[e.riskLevel]}}/>{e.location}</span>
              <small>{t("report.types."+e.type, e.type)}</small><Crosshair size={14}/>
            </button>)}</div>
          </section>
        </>}
      </Pane>
    )}
    {!disasterPanel && priorityEvent && priorityPlan && <Mission>
      <button className="summary" aria-expanded={expanded} onClick={()=>{
        setExpanded(!expanded);
        if(!expanded && window.innerWidth<=800) setCollapsed(true);
      }}><Drone size={19}/>{t("missionSummary.kicker")}{expanded?<ChevronUp size={16}/>:<ChevronDown size={16}/>}</button>
      {expanded && <section>
        <h2>{priorityEvent.location}</h2>
        <small>{t("report.types."+priorityEvent.type, priorityEvent.type)} · {t("missionSummary.simulation")}</small>
        <div className="coords"><Crosshair size={14}/><bdi dir="ltr">
          {Math.abs(priorityEvent.lat).toFixed(2)}° {priorityEvent.lat < 0 ? "S" : "N"} · {Math.abs(priorityEvent.lng).toFixed(2)}° {priorityEvent.lng < 0 ? "W" : "E"}
        </bdi></div>
        <dl>
          <dt>{t("missionSummary.gnss")}</dt><dd>{gnssStatus?.fixType ?? t("gnss.acquiring")}</dd>
          <dt>{t("missionSummary.hub")}</dt><dd>{priorityPlan.sortieLaunchName}</dd>
          <dt>{t("missionSummary.route")}</dt><dd>{priorityPlan.sortieDistanceKm} km</dd>
          <dt>{t("missionSummary.eta")}</dt><dd>{formatEta(priorityPlan.deploymentEtaMin)}</dd>
        </dl>
        <button className="launch" onClick={openDroneConsole}>{t("missionSummary.openDrone")}<ArrowRight size={16}/></button>
      </section>}
    </Mission>}
  </>;
}
