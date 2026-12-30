import { CloudSun, TriangleAlert, Info, Drone, Satellite, CirclePlus, Layers } from "lucide-react";
import type { ComponentProps, PointerEvent } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { useDashboardViewStore } from "../stores/dashboardView";
import { useDroneStore } from "../stores/drone";
import { useMapLayersStore } from "../stores/mapLayers";
import { useDisasterStore } from "../stores/disaster";
import { useAfricaGeoStore } from "../stores/africaGeo";

const Wrapper = styled.div`
  position:absolute; bottom:20px; left:0; width:100%; z-index:10001;
  display:flex; justify-content:center;
  @media(max-width:800px){bottom:32px}
`;

const Buttons = styled.div`
  position:relative; display:flex; align-items:center; gap:4px;
  padding:4px; background:white; border-radius:8px;
  border:1px solid #d2dbdd; box-shadow:0 2px 6px #14282e1c;
  pointer-events:auto;
  @media(max-width:450px){gap:1px;padding:4px}
`;

function resetMagnet(event: PointerEvent<HTMLDivElement>) {
  event.currentTarget.querySelectorAll("button").forEach((button) => {
    button.style.setProperty("--magnet-x", "0px");
    button.style.setProperty("--magnet-y", "0px");
  });
}

function moveMagnet(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    resetMagnet(event);
    return;
  }

  const container = event.currentTarget;
  const rect = container.getBoundingClientRect();
  const scale = rect.width / container.offsetWidth;
  if (!scale) return;
  const x = (event.clientX - rect.left) / scale;
  const y = (event.clientY - rect.top) / scale;

  container.querySelectorAll("button").forEach((button) => {
    // Layout coordinates remain stable while the button follows the pointer.
    const dx = x - (button.offsetLeft + button.offsetWidth / 2);
    const dy = y - (button.offsetTop + button.offsetHeight / 2);
    const strength = Math.max(0, 1 - Math.hypot(dx, dy) / 88);
    button.style.setProperty("--magnet-x", `${dx * strength * 0.3}px`);
    button.style.setProperty("--magnet-y", `${dy * strength * 0.3}px`);
  });
}

const Button = styled.button.attrs<{ $active?: boolean }>((props) => ({
  "aria-pressed": Boolean(props.$active),
}))`
  pointer-events:auto; display:grid; place-items:center;
  width:44px; height:44px; border:none; border-radius:6px;
  color:#36484e; background:transparent; cursor:pointer;
  transform:translate(var(--magnet-x,0px),var(--magnet-y,0px));
  transition:transform .14s ease-out,background .15s;
  @media(min-width:1280px){
    display:flex; align-items:center; justify-content:center; gap:6px;
    width:auto; padding-inline:8px; font:inherit; font-size:13px; font-weight:500; white-space:nowrap;
    &::after {content:attr(aria-label)}
  }
  &:hover {background:#fff0e6;color:#c84d08}
  &[aria-pressed="true"] {background:#b74108;color:white}
  &:focus-visible {outline:2px solid #d7500a;}
  @media(max-width:450px){width:min(42px,12vw);height:40px}
  @media(prefers-reduced-motion:reduce),(hover:none){transform:none;transition:none}
`;

export default function Footer(props: ComponentProps<typeof Wrapper>) {
  const { t } = useTranslation();
  const mode = useDashboardViewStore((s) => s.mode);
  const weatherTemplate = useDashboardViewStore((s) => s.weatherTemplate);
  const disasterPanel = useDashboardViewStore((s) => s.disasterPanel);
  const projectIntro = useDashboardViewStore((s) => s.projectIntro);
  const drone = useDroneStore((s) => s.drone);
  const bar = useMapLayersStore((s) => s.bar);
  const reportFormOpen = useDisasterStore((s) => s.reportFormOpen);
  const showAfricaGeo = useAfricaGeoStore((s) => s.showAfricaGeo);

  // Reset all views to default (charts), then apply overrides
  const activate = (overrides: Record<string, boolean | string | number | null>) => {
    useDashboardViewStore.setState({ mode: true, disasterPanel: false, projectIntro: false });
    useMapLayersStore.setState({ cloud: false, bar: false });
    useDroneStore.setState({ drone: false, droneAction: null });
    useAfricaGeoStore.setState({ showAfricaGeo: false });
    useDisasterStore.setState({ reportFormOpen: false, autoNavigate: false });
    for (const [k, v] of Object.entries(overrides)) {
      if (k === "mode") useDashboardViewStore.setState({ mode: v as boolean });
      else if (k === "weatherTemplate") useDashboardViewStore.setState({ weatherTemplate: v as 0 | 1 | 2 | 3 | 4 });
      else if (k === "disasterPanel") useDashboardViewStore.setState({ disasterPanel: v as boolean });
      else if (k === "projectIntro") useDashboardViewStore.setState({ projectIntro: v as boolean });
      else if (k === "drone") useDroneStore.setState({ drone: v as boolean });
      else if (k === "bar") useMapLayersStore.setState({ bar: v as boolean });
      else if (k === "reportFormOpen") useDisasterStore.setState({ reportFormOpen: v as boolean });
      else if (k === "showAfricaGeo") useAfricaGeoStore.setState({ showAfricaGeo: v as boolean });
    }
  };

  // Each button: if not active → reset all + activate this one. If active → reset to default.

  const handleWeatherClick = () => {
    if (mode) {
      let next = (weatherTemplate + 1) % 5;
      if (next === 2) next = 3;
      activate({ mode: false, weatherTemplate: next });
    } else {
      activate({});
    }
  };

  const handleDisasterClick = () => {
    if (!disasterPanel) activate({ disasterPanel: true });
    else activate({});
  };

  const handleProjectIntro = () => {
    if (!projectIntro) activate({ projectIntro: true });
    else activate({});
  };

  const handleDroneClick = () => {
    if (!drone) activate({ drone: true });
    else activate({});
  };

  const handleGnssClick = () => {
    if (!bar) activate({ bar: true });
    else activate({});
  };

  const handleReportForm = () => {
    if (!reportFormOpen) activate({ reportFormOpen: true });
    else activate({});
  };

  const handleAfricaGeo = () => {
    if (!showAfricaGeo) activate({ showAfricaGeo: true });
    else activate({});
  };

  return (
    <Wrapper {...props}>
      <Buttons onPointerMove={moveMagnet} onPointerLeave={resetMagnet} onPointerCancel={resetMagnet}>
        <Button $active={!mode} onClick={handleWeatherClick} aria-label={t("nav.weather")} title={t("nav.weather")}>
          <CloudSun size={18} strokeWidth={1.8} aria-hidden />
        </Button>
        <Button $active={disasterPanel} onClick={handleDisasterClick} aria-label={t("nav.disaster")} title={t("nav.disaster")}>
          <TriangleAlert size={18} strokeWidth={1.8} aria-hidden />
        </Button>
        <Button $active={projectIntro} onClick={handleProjectIntro} aria-label={t("nav.intro")} title={t("nav.intro")}>
          <Info size={18} strokeWidth={1.8} aria-hidden />
        </Button>
        <Button $active={drone} onClick={handleDroneClick} aria-label={t("nav.drone")} title={t("nav.drone")}>
          <Drone size={18} strokeWidth={1.8} aria-hidden />
        </Button>
        <Button $active={bar} onClick={handleGnssClick} aria-label={t("nav.gnss")} title={t("nav.gnss")}>
          <Satellite size={18} strokeWidth={1.8} aria-hidden />
        </Button>
        <Button $active={reportFormOpen} onClick={handleReportForm} aria-label={t("nav.report")} title={t("nav.report")}>
          <CirclePlus size={18} strokeWidth={1.8} aria-hidden />
        </Button>
        <Button $active={showAfricaGeo} onClick={handleAfricaGeo} aria-label={t("nav.geo")} title={t("nav.geo")}>
          <Layers size={18} strokeWidth={1.8} aria-hidden />
        </Button>
      </Buttons>
    </Wrapper>
  );
}
