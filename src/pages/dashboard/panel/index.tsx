import { lazy, Suspense, Fragment } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import AutoFit from "@/components/autoFit";
import { useDashboardViewStore } from "../stores/dashboardView";
import { useDroneStore } from "../stores/drone";
import { useMapLayersStore } from "../stores/mapLayers";
import { useDisasterStore } from "../stores/disaster";

import Header from "./header";
import Footer from "./footer";
import { SkeletonWeatherGrid } from "../components/Skeleton";
import ReportForm from "./reportForm";

// Lazy-load layout variants that pull in echarts (~620 kB) or other heavy deps.
const WeatherLayout = lazy(() => import("@/pages/dashboard/components/WeatherLayout"));
const ChartsLayout = lazy(() => import("@/pages/dashboard/components/ChartsLayout"));
const IntroLayout = lazy(() => import("@/pages/dashboard/components/IntroLayout"));
const GnssLayout = lazy(() => import("@/pages/dashboard/components/GnssLayout"));
const DroneLayout = lazy(() => import("@/pages/dashboard/components/DroneLayout"));

const MapOverlay = styled.div`
  position:relative; height:100%; display:flex; flex-direction:column;
  font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","PingFang TC","Microsoft YaHei","Segoe UI",sans-serif;
`;

const GridWrapper = styled.div`
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-template-rows: repeat(6, minmax(0, 1fr));
  gap: 20px;
  padding: 16px 16px 92px;
  @media (max-width: 650px) { padding: 10px 10px 92px; }
  font-variant-numeric: tabular-nums;
  @media(prefers-reduced-motion:no-preference){animation: fadeIn .16s ease-out;}

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
`;

export default function Content() {
  const { i18n } = useTranslation();
  const mode = useDashboardViewStore((s) => s.mode);
  const projectIntro = useDashboardViewStore((s) => s.projectIntro);
  const drone = useDroneStore((s) => s.drone);
  const bar = useMapLayersStore((s) => s.bar);
  const reportFormOpen = useDisasterStore((s) => s.reportFormOpen);
  const Frame = mode && !projectIntro && !bar ? Fragment : AutoFit;

  return (
    <MapOverlay lang={i18n.language} dir={i18n.dir()}>
      <Header />
      <Frame>
      <Suspense fallback={<GridWrapper><SkeletonWeatherGrid /></GridWrapper>}>
        {projectIntro ? (
          <IntroLayout />
        ) : bar ? (
          <GnssLayout />
        ) : (
          <>
            <GridWrapper>
              {drone ? (
                <DroneLayout />
              ) : mode ? (
                <ChartsLayout />
              ) : (
                <WeatherLayout />
              )}
            </GridWrapper>
          </>
        )}
      </Suspense>
      </Frame>
      <Footer />
      {reportFormOpen && <ReportForm />}
    </MapOverlay>
  );
}
