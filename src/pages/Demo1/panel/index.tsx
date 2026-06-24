import { lazy, Suspense, useEffect } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import useMoveTo from "@/hooks/useMoveTo";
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
const WeatherLayout = lazy(() => import("@/pages/Demo1/components/WeatherLayout"));
const ChartsLayout = lazy(() => import("@/pages/Demo1/components/ChartsLayout"));
const IntroLayout = lazy(() => import("@/pages/Demo1/components/IntroLayout"));
const GnssLayout = lazy(() => import("@/pages/Demo1/components/GnssLayout"));
const DroneLayout = lazy(() => import("@/pages/Demo1/components/DroneLayout"));

const GridWrapper = styled.div`
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-template-rows: repeat(6, minmax(0, 1fr));
  gap: 20px;
  padding: 20px;
  animation: fadeIn 0.35s ease-out;

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;

export default function Content() {
  useTranslation();
  const mode = useDashboardViewStore((s) => s.mode);
  const projectIntro = useDashboardViewStore((s) => s.projectIntro);
  const drone = useDroneStore((s) => s.drone);
  const bar = useMapLayersStore((s) => s.bar);
  const reportFormOpen = useDisasterStore((s) => s.reportFormOpen);
  const topBox = useMoveTo("toBottom", 0.6);
  const bottomBox = useMoveTo("toTop", 0.8, 0.5);

  useEffect(() => {
    // Trigger entrance animations on mount
    topBox.restart();
    bottomBox.restart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const unMapPlaySub = useDashboardViewStore.subscribe(
      (s) => s.mode,
      (v) => {
        if (v) {
          topBox.restart();
          bottomBox.restart();
        }
      }
    );

    return () => {
      unMapPlaySub();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AutoFit>
      <Header ref={topBox.ref} />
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
      <Footer ref={bottomBox.ref} />
      {reportFormOpen && <ReportForm />}
    </AutoFit>
  );
}
