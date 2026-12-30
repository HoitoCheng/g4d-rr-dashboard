import { useEffect, useState, type ComponentProps } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import StatsBar from "../components/StatsBar";
import { Map as MapIcon, Orbit } from "lucide-react";
import { useMapLayersStore } from "../stores/mapLayers";

import { useDisasterStore } from "../stores/disaster";

const TitleWrapper = styled.header`
  display:flex; align-items:center; gap:16px; padding:0 20px;
  flex:0 0 68px; background:#fff; color:#202c32; z-index:5;
  border-bottom:1px solid #d9e0e2; pointer-events:auto;
  h1 { font-size:18px; line-height:1.2; margin:0; font-weight:650; }
  img { width:36px; height:36px; }
  small { color:#627278; font-size:12px; }
  select { font:inherit; font-size:14px; background:white; padding:8px;
    border:1px solid #d6dddf; border-radius:6px; color:inherit; }
  @media(max-width:1100px){ small {display:none} }
  @media(max-width:650px){
    gap:8px; padding:4px 8px; flex-basis:auto; min-height:52px;
    span {max-width:32%; overflow-wrap:anywhere}
    h1 {overflow-wrap:anywhere}
    @media(max-width:420px){img{display:none}}
    h1{font-size:15px;} img{width:26px;height:26px}
    select{max-width:86px;font-size:12px}
  }
`;

const Switch = styled.div`
  display:flex; flex:none; gap:2px; padding:3px;
  background:#edf2f3; border-radius:6px;
  button {
    display:flex; align-items:center; justify-content:center; gap:6px;
    height:32px; padding:0 10px; border:0; border-radius:4px;
    font:inherit; font-size:13px; font-weight:500; white-space:nowrap;
    background:transparent; color:#475a61; cursor:pointer;
  }
  button:hover {color:#a83906}
  button[aria-pressed=true] {background:white; color:#a83906; box-shadow:0 1px 3px #14282e26}
  @media(max-width:1300px){
    button {width:36px;padding:0}
    span {display:none}
  }
  @media(max-width:600px){
    padding:0;
    button {height:36px}
    button[aria-pressed=true] {display:none}
  }
`;

function BasemapSwitch() {
  const { t } = useTranslation();
  const satellite = useMapLayersStore(s => s.satelliteImagery);
  return (
    <Switch>
      <button type="button" aria-pressed={!satellite} aria-label={t("basemap.map")} title={t("basemap.map")}
        onClick={() => useMapLayersStore.setState({ satelliteImagery:false })}>
        <MapIcon size={17} aria-hidden/><span>{t("basemap.map")}</span>
      </button>
      <button type="button" aria-pressed={satellite} aria-label={t("basemap.satellite")} title={t("basemap.satellite")}
        onClick={() => useMapLayersStore.setState({ satelliteImagery:true })}>
        <Orbit size={17} aria-hidden/><span>{t("basemap.satellite")}</span>
      </button>
    </Switch>
  );
}

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "zh-CN", label: "简体中文" },
  { code: "zh-TW", label: "繁體中文" },
  { code: "fr", label: "Français" },
  { code: "ar", label: "العربية" },
  { code: "sw", label: "Kiswahili" },
  { code: "pt", label: "Português" },
];

function UpdateTime({ timestamp }: { timestamp: number }) {
  const { t, i18n } = useTranslation();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 60_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [timestamp]);

  const minutes = Math.floor((now - timestamp) / 60_000);
  const [unit, divisor] = minutes >= 1440 ? ["day", 1440] as const
    : minutes >= 60 ? ["hour", 60] as const : ["minute", 1] as const;
  const date = new Date(timestamp);
  return (
    <time dateTime={date.toISOString()} title={date.toLocaleString(i18n.language)}
      style={{display:"block", color:"#52646b", fontVariantNumeric:"tabular-nums"}}>
      {minutes < 1 ? t("charts.justUpdated") : t("charts.updatedAgo", {
        when: new Intl.RelativeTimeFormat(i18n.language).format(-Math.floor(minutes / divisor), unit),
      })}
    </time>
  );
}

export default function Header(props: ComponentProps<typeof TitleWrapper>) {
  const { t, i18n } = useTranslation();

  const source = useDisasterStore(s => s.eventsError);
  const updatedAt = useDisasterStore(s => s.eventsUpdatedAt);
  return (
    <TitleWrapper {...props}>
      <img src={import.meta.env.BASE_URL + "favicon.png"} alt="G4D-RR" />
      <div style={{marginInlineEnd:"auto"}}>
        <h1>{t("header.title")}</h1>
        <small>G4D-RR · Hoito Cheng</small>
      </div>
      <StatsBar />
      <span style={{fontSize:12,lineHeight:1.5,color: source ? "#a8470b" : "#196a59"}}>
        {source === "mock" ? t("missionSummary.demoData") : source ? t("charts.refreshFailed") : "NASA EONET"}
        {updatedAt !== null && <UpdateTime timestamp={updatedAt} />}
      </span>
      <BasemapSwitch />
      <select aria-label={t("language.selector")} value={i18n.language} onChange={e => i18n.changeLanguage(e.target.value)}>
        {LANGUAGES.map(lang => <option key={lang.code} value={lang.code}>{lang.label}</option>)}
      </select>
    </TitleWrapper>
  );
}
