import { Fragment, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import useMoveTo from "@/hooks/useMoveTo";
import { useDashboardViewStore } from "../stores/dashboardView";
import { useDisasterStore } from "../stores/disaster";
import { useDroneStore } from "../stores/drone";
import { Card, CardTitle } from "@/pages/Demo1/components/contentLayout";
import { SkeletonCard, SkeletonList } from "../components/Skeleton";
import { planMission } from "@/services/pathPlanningService";

import DisasterList from "../panel/disasterList";
import Chart1 from "../panel/chart1";
import Chart3 from "../panel/chart3";
import Chart4 from "../panel/chart4";
import Chart5 from "../panel/chart5";
import Chart6 from "../panel/chart6";
import Chart7 from "../panel/chart7";

const MissionCard = styled.div`
  grid-area: 5 / 2 / 6 / 4;
  align-self: end;
  justify-self: center;
  width: min(560px, 100%);
  pointer-events: auto;
  z-index: 10000;
  border: 1px solid rgba(234, 88, 12, 0.28);
  border-radius: 8px;
  background: rgba(255, 248, 238, 0.88);
  backdrop-filter: blur(7px);
  box-shadow: 0 14px 34px rgba(90, 74, 66, 0.16);
  padding: 12px 14px;

  @media (max-width: 1100px) {
    display: none;
  }
`;

const MissionKicker = styled.div`
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #ea580c;
  margin-bottom: 7px;
`;

const MissionTitle = styled.div`
  font-size: 16px;
  font-weight: 900;
  color: #3d2f28;
  line-height: 1.25;
`;

const MissionMeta = styled.div`
  margin-top: 4px;
  font-size: 12px;
  color: #64748b;
`;

const MissionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 7px;
  margin-top: 10px;
`;

const MissionCell = styled.div`
  border: 1px solid rgba(234, 88, 12, 0.16);
  background: rgba(255, 245, 232, 0.58);
  border-radius: 6px;
  padding: 7px 8px;
  min-width: 0;
`;

const MissionCellLabel = styled.div`
  font-size: 10px;
  font-weight: 800;
  color: #64748b;
  margin-bottom: 3px;
`;

const MissionCellValue = styled.div`
  font-size: 13px;
  font-weight: 900;
  color: #3d2f28;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const MissionActions = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
`;

const ConfidenceText = styled.div`
  font-size: 11px;
  font-weight: 800;
  color: #166534;
`;

const MissionButton = styled.button`
  border: 1px solid rgba(22, 163, 74, 0.35);
  border-radius: 6px;
  padding: 8px 14px;
  background: linear-gradient(135deg, #16a34a, #22c55e);
  color: #fff;
  font-size: 12px;
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 8px 22px rgba(22, 163, 74, 0.18);

  &:hover {
    filter: brightness(1.04);
    transform: translateY(-1px);
  }
`;

function formatEta(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

export default function ChartsLayout() {
  const { t } = useTranslation();
  const disasterPanel = useDashboardViewStore((s) => s.disasterPanel);
  const eventsLoading = useDisasterStore((s) => s.eventsLoading);
  const events = useDisasterStore((s) => s.events);
  const selectedDisasterId = useDisasterStore((s) => s.selectedDisasterId);
  const gnssStatus = useDisasterStore((s) => s.gnssStatus);
  const leftBox = useMoveTo("toRight", 0.8, 0.5);
  const leftBox1 = useMoveTo("toRight", 0.8, 0.6);
  const leftBox2 = useMoveTo("toRight", 0.8, 0.7);
  const rightBox = useMoveTo("toLeft", 0.8, 0.5);
  const rightBox1 = useMoveTo("toLeft", 0.8, 0.6);
  const rightBox2 = useMoveTo("toLeft", 0.8, 0.7);

  const TITLES = useMemo(() => ({
    chart1: [t("charts.disastersByType"), t("charts.typeAnalysis")],
    chart3: [t("charts.criticalLocations"), t("charts.environmentWatch")],
    chart4: [t("charts.environmentIndex"), t("charts.healthMetrics")],
    chart5: [t("charts.landDegradation"), t("charts.soilQuality")],
    chart6: [t("charts.riskLevel"), t("charts.severityScale")],
    chart7: [t("charts.monthlyTrend"), t("charts.sixMonthOverview")],
  }), [t]);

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

  useEffect(() => {
    leftBox.restart();
    leftBox1.restart();
    leftBox2.restart();
    rightBox.restart();
    rightBox1.restart();
    rightBox2.restart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Fragment key="charts">
      {disasterPanel ? (
        <div style={{ gridArea: "1 / 1 / 7 / 2", position: "relative", overflow: "hidden" }}>
          {eventsLoading ? (
            <Card style={{ height: "100%" }}>
              <SkeletonList rows={12} />
            </Card>
          ) : (
            <DisasterList />
          )}
        </div>
      ) : (
        <>
          <Card ref={leftBox.ref} style={{ gridArea: "1 / 1 / 3 / 2" }}>
            <CardTitle>
              {TITLES.chart1[0]}
              <span>{TITLES.chart1[1]}</span>
            </CardTitle>
            {eventsLoading ? <SkeletonCard /> : <Chart1 />}
          </Card>
          <Card ref={leftBox1.ref} style={{ gridArea: "3 / 1 / 5 / 2" }}>
            <CardTitle>
              {TITLES.chart7[0]}
              <span>{TITLES.chart7[1]}</span>
            </CardTitle>
            {eventsLoading ? <SkeletonCard /> : <Chart7 />}
          </Card>
          <Card ref={leftBox2.ref} style={{ gridArea: "5 / 1 / 7 / 2" }}>
            <CardTitle>
              {TITLES.chart3[0]}
              <span>{TITLES.chart3[1]}</span>
            </CardTitle>
            {eventsLoading ? <SkeletonCard /> : <Chart3 />}
          </Card>
        </>
      )}
      <Card ref={rightBox.ref} style={{ gridArea: "1 / 4 / 3 / 5" }}>
        <CardTitle>
          {TITLES.chart4[0]}
          <span>{TITLES.chart4[1]}</span>
        </CardTitle>
        {eventsLoading ? <SkeletonCard /> : <Chart4 />}
      </Card>
      <Card ref={rightBox1.ref} style={{ gridArea: "3 / 4 / 5 / 5" }}>
        <CardTitle>
          {TITLES.chart5[0]}
          <span>{TITLES.chart5[1]}</span>
        </CardTitle>
        {eventsLoading ? <SkeletonCard /> : <Chart5 />}
      </Card>
      <Card ref={rightBox2.ref} style={{ gridArea: "5 / 4 / 7 / 5" }}>
        <CardTitle>
          {TITLES.chart6[0]}
          <span>{TITLES.chart6[1]}</span>
        </CardTitle>
        {eventsLoading ? <SkeletonCard /> : <Chart6 />}
      </Card>
      {!disasterPanel && !eventsLoading && priorityEvent && priorityPlan && (
        <MissionCard>
          <MissionKicker>{t("missionSummary.kicker")}</MissionKicker>
          <MissionTitle>{priorityEvent.type} · {priorityEvent.location}</MissionTitle>
          <MissionMeta>{t("missionSummary.meta")}</MissionMeta>
          <MissionGrid>
            <MissionCell>
              <MissionCellLabel>{t("missionSummary.gnss")}</MissionCellLabel>
              <MissionCellValue>{gnssStatus ? gnssStatus.fixType : t("gnss.acquiring")}</MissionCellValue>
            </MissionCell>
            <MissionCell>
              <MissionCellLabel>{t("missionSummary.hub")}</MissionCellLabel>
              <MissionCellValue>{priorityPlan.hub.name.replace(" Hub", "")}</MissionCellValue>
            </MissionCell>
            <MissionCell>
              <MissionCellLabel>{t("missionSummary.route")}</MissionCellLabel>
              <MissionCellValue>{priorityPlan.totalDistanceKm} km</MissionCellValue>
            </MissionCell>
            <MissionCell>
              <MissionCellLabel>{t("missionSummary.eta")}</MissionCellLabel>
              <MissionCellValue>{formatEta(priorityPlan.estimatedFlightTimeMin)}</MissionCellValue>
            </MissionCell>
          </MissionGrid>
          <MissionActions>
            <ConfidenceText>{t("missionSummary.confidence")}</ConfidenceText>
            <MissionButton type="button" onClick={openDroneConsole}>
              {t("missionSummary.openDrone")}
            </MissionButton>
          </MissionActions>
        </MissionCard>
      )}
    </Fragment>
  );
}
