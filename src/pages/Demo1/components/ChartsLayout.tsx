import { Fragment, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import useMoveTo from "@/hooks/useMoveTo";
import { useDashboardViewStore } from "../stores/dashboardView";
import { useDisasterStore } from "../stores/disaster";
import { Card, CardTitle } from "@/pages/Demo1/components/contentLayout";
import { SkeletonCard, SkeletonList } from "../components/Skeleton";

import DisasterList from "../panel/disasterList";
import Chart1 from "../panel/chart1";
import Chart3 from "../panel/chart3";
import Chart4 from "../panel/chart4";
import Chart5 from "../panel/chart5";
import Chart6 from "../panel/chart6";
import Chart7 from "../panel/chart7";

export default function ChartsLayout() {
  const { t } = useTranslation();
  const disasterPanel = useDashboardViewStore((s) => s.disasterPanel);
  const eventsLoading = useDisasterStore((s) => s.eventsLoading);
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
    </Fragment>
  );
}
