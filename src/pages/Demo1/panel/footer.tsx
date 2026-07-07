import type { ComponentProps } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { useDashboardViewStore } from "../stores/dashboardView";
import { useDroneStore } from "../stores/drone";
import { useMapLayersStore } from "../stores/mapLayers";
import { useDisasterStore } from "../stores/disaster";
import { useAfricaGeoStore } from "../stores/africaGeo";

const Wrapper = styled.div`
  position: absolute;
  bottom: 0;
  height: 100px;
  width: 100%;
`;

const Buttons = styled.div`
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 800px;
  height: 80px;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  gap: 30px;
  z-index: 10;
  padding-bottom: 20px;
`;

const Button = styled.button<{ $active?: boolean }>`
  pointer-events: auto;
  position: relative;
  background: linear-gradient(135deg, #ff6715 0%, #ff8c00 100%);
  color: white;
  border: none;
  outline: none;
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      135deg,
      rgba(234, 88, 12, 0.1) 0%,
      transparent 100%
    );
    opacity: 0;
    transition: opacity 0.3s;
  }

  &:hover {
    transform: translateY(-5px) scale(1.1);
    border-color: #ff6715;
    box-shadow: 0 0 15px rgba(255, 103, 21, 0.4);
    color: #ff6715;
  }

  &:hover::before {
    opacity: 1;
  }

  &.active:hover {
    box-shadow: 0 6px 20px rgba(255, 103, 21, 0.7);
  }

  ${(props) =>
    props.$active &&
    `
    width: 60px;
    height: 60px;
    background: rgba(255, 255, 255, 0.95);
    color: #d35400 !important;
    border: 1px solid rgba(234, 88, 12, 0.3);
    box-shadow: 0 4px 15px rgba(255, 103, 21, 0.3);
    margin-bottom: 5px;
  `}
`;

const Bg = () => (
  <svg
    viewBox="0 0 1920 100"
    preserveAspectRatio="none"
    width="100%"
    height="100%">
    <defs>
      <linearGradient id="grad-bottom" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fff5e8" stopOpacity="0.5" />
        <stop offset="100%" stopColor="#fff5e8" stopOpacity="1" />
      </linearGradient>

      <path id="pulse-path" d="M960,100 Q960,40 1300,40" />
      <path id="pulse-path-left" d="M960,100 Q960,40 620,40" />
    </defs>

    <path
      d="M0,100 H1920 V100 Q1600,100 1450,100 Q1300,80 1200,60 Q960,10 720,60 Q620,80 470,100 Q320,100 0,100 Z"
      fill="url(#grad-bottom)"
      stroke="none"></path>

    <path
      d="M0,100 Q320,100 470,100 Q620,80 720,60 Q960,10 1200,60 Q1300,80 1450,100 Q1600,100 1920,100"
      fill="none"
      stroke="#ff6715"
      strokeWidth="1"
      strokeOpacity="0.4"></path>

    <path
      d="M720,60 Q960,10 1200,60"
      fill="none"
      stroke="#ff6715"
      strokeWidth="2"
      strokeLinecap="round"></path>
  </svg>
);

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
      <Bg />
      <Buttons>
        {/* Button 1: Weather - cloud icon */}
        <Button $active={!mode} onClick={handleWeatherClick} aria-label={t("nav.weather")} title={t("nav.weather")}>
          <svg
            fill="currentColor"
            viewBox="0 0 1024 1024"
            width="24"
            height="24">
            <path d="M746.666667 725.333333c59.733333-12.8 106.666667-64 106.666666-128 0-72.533333-55.466667-128-128-128-17.066667 0-29.866667 4.266667-42.666666 8.533334V469.333333c0-93.866667-76.8-170.666667-170.666667-170.666666s-170.666667 76.8-170.666667 170.666666c0 17.066667 4.266667 29.866667 4.266667 46.933334-8.533333-4.266667-17.066667-4.266667-25.6-4.266667C260.266667 512 213.333333 558.933333 213.333333 618.666667S260.266667 725.333333 320 725.333333h426.666667z m0 85.333334h-426.666667C213.333333 810.666667 128 725.333333 128 618.666667c0-85.333333 55.466667-157.866667 128-183.466667C273.066667 311.466667 379.733333 213.333333 512 213.333333c110.933333 0 209.066667 72.533333 243.2 170.666667 102.4 12.8 183.466667 102.4 183.466667 213.333333s-85.333333 200.533333-192 213.333334z"></path>
          </svg>
        </Button>

        {/* Button 2: Disaster list - warning icon */}
        <Button $active={disasterPanel} onClick={handleDisasterClick} aria-label={t("nav.disaster")} title={t("nav.disaster")}>
          <svg
            fill="currentColor"
            viewBox="0 0 1024 1024"
            width="24"
            height="24">
            <path d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z"></path>
            <path d="M464 336a48 48 0 1 0 96 0 48 48 0 1 0-96 0zm72 112h-48c-4.4 0-8 3.6-8 8v272c0 4.4 3.6 8 8 8h48c4.4 0 8-3.6 8-8V456c0-4.4-3.6-8-8-8z"></path>
          </svg>
        </Button>

        {/* Button 3: Project intro - document icon */}
        <Button $active={projectIntro} onClick={handleProjectIntro} aria-label={t("nav.intro")} title={t("nav.intro")}>
          <svg
            fill="currentColor"
            viewBox="0 0 1024 1024"
            width="24"
            height="24">
            <path d="M832 64H192c-17.7 0-32 14.3-32 32v832c0 17.7 14.3 32 32 32h640c17.7 0 32-14.3 32-32V96c0-17.7-14.3-32-32-32zm-40 824H232V136h560v752zM304 230h416v60H304v-60zm0 154h416v60H304v-60zm0 154h416v60H304v-60zm0 154h278v60H304v-60z"></path>
          </svg>
        </Button>

        {/* Button 4: Drone - drone icon */}
        <Button $active={drone} onClick={handleDroneClick} aria-label={t("nav.drone")} title={t("nav.drone")}>
          <svg
            fill="currentColor"
            viewBox="0 0 1024 1024"
            width="24"
            height="24">
            <path d="M928 160H96c-17.7 0-32 14.3-32 32v640c0 17.7 14.3 32 32 32h832c17.7 0 32-14.3 32-32V192c0-17.7-14.3-32-32-32zm-40 632H136V232h752v560z"></path>
            <path d="M610.3 476h123.4c1.3 0 2.3-3.6 2.3-8v-48c0-4.4-1-8-2.3-8H610.3c-1.3 0-2.3 3.6-2.3 8v48c0 4.4 1 8 2.3 8zm4.8 144h185.7c3.9 0 7.1-3.6 7.1-8v-48c0-4.4-3.2-8-7.1-8H615.1c-3.9 0-7.1 3.6-7.1 8v48c0 4.4 3.2 8 7.1 8zM224 673h43.9c4.2 0 7.6-3.3 7.9-7.5 3.8-50.5 46-90.5 97.2-90.5s93.4 40 97.2 90.5c.3 4.2 3.7 7.5 7.9 7.5H522a8 8 0 0 0 8-8.4c-2.8-53.3-32-99.7-74.6-126.1 18.1-19.9 29.1-46.4 29.1-75.5 0-61.9-49.9-112-111.4-112s-111.4 50.1-111.4 112c0 29.1 11 55.5 29.1 75.5-42.7 26.5-71.8 72.8-74.6 126.1-.4 4.6 3.2 8.4 7.8 8.4zm149-262c28.5 0 51.7 23.3 51.7 52s-23.2 52-51.7 52-51.7-23.3-51.7-52 23.2-52 51.7-52z"></path>
          </svg>
        </Button>

        {/* Button 5: GNSS Satellites */}
        <Button $active={bar} onClick={handleGnssClick} aria-label={t("nav.gnss")} title={t("nav.gnss")}>
          <svg
            fill="currentColor"
            viewBox="0 0 1024 1024"
            width="24"
            height="24">
            <path d="M923.9 346.4c-2.6-11.8-14-19.4-25.9-17.2L769.5 352 194.6 115.8l-69.3 15.7L471 478.8l-118.9 26.9-75.8-57.3-39.2 8.8 62.9 137.5 137.5 62.9 8.8-39.2-57.3-75.8 26.9-118.9L763.2 669.6l15.7-69.3L541.1 25.4l15.7-69.3L941.1 320.5c2.2 11.9-5.4 23.3-17.2 25.9z"></path>
          </svg>
        </Button>

        {/* Button 6: Citizen Report */}
        <Button $active={reportFormOpen} onClick={handleReportForm} aria-label={t("nav.report")} title={t("nav.report")}>
          <svg fill="currentColor" viewBox="0 0 1024 1024" width="24" height="24">
            <path d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm192 472c0 4.4-3.6 8-8 8H544v152c0 4.4-3.6 8-8 8h-48c-4.4 0-8-3.6-8-8V544H328c-4.4 0-8-3.6-8-8v-48c0-4.4 3.6-8 8-8h152V328c0-4.4 3.6-8 8-8h48c4.4 0 8 3.6 8 8v152h152c4.4 0 8 3.6 8 8v48z"/>
          </svg>
        </Button>

        {/* Button 7: Africa Geo Portal */}
        <Button $active={showAfricaGeo} onClick={handleAfricaGeo} aria-label={t("nav.geo")} title={t("nav.geo")}>
          <svg fill="currentColor" viewBox="0 0 1024 1024" width="24" height="24">
            <path d="M928 160H96c-17.7 0-32 14.3-32 32v640c0 17.7 14.3 32 32 32h832c17.7 0 32-14.3 32-32V192c0-17.7-14.3-32-32-32zm-40 632H136V232h752v560z"/>
            <path d="M512 192c-88.4 0-160 71.6-160 160s71.6 160 160 160 160-71.6 160-160-71.6-160-160-160zm-64 208c-8.8 0-16-7.2-16-16s7.2-16 16-16h128c8.8 0 16 7.2 16 16s-7.2 16-16 16H448z"/>
            <path d="M330.7 579.1C270 611.3 224 675.2 224 746v30c0 26.5 21.5 48 48 48h480c26.5 0 48-21.5 48-48v-30c0-70.8-46-134.7-106.7-166.9-18.1-9.6-38.9-14-60-14H390.7c-21.1 0-41.9 4.4-60 14z"/>
          </svg>
        </Button>
      </Buttons>
    </Wrapper>
  );
}
