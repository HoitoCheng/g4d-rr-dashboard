import { useTranslation } from "react-i18next";
import Chart from "@/components/chart";
import { LineChart } from "echarts/charts";
import { TooltipComponent, GridComponent, LegendComponent } from "echarts/components";
import { useDisasterStore } from "../stores/disaster";
import { getMonthlyCounts } from "@/disasterData";

import { colors } from "@/styles/theme";

const TYPE_COLORS = {
  Flood: colors.blue,
  Wildfire: colors.red,
  Drought: colors.amber,
};

const SERIES_DEFAULTS = {
  type: "line" as const,
  smooth: true,
  symbol: "circle" as const,
  symbolSize: 6,
  lineStyle: { width: 2 },
  areaStyle: { opacity: 0.1 },
  animationDuration: 1000,
  animationEasing: "cubicOut" as const,
};

const DISASTER_TYPES = ["Flood", "Wildfire", "Drought"] as const;

export default function Chart7() {
  const { t } = useTranslation();
  const events = useDisasterStore((s) => s.events);
  const monthlyData = getMonthlyCounts(events, 6, 42);

  return (
    <Chart
      use={[LineChart, TooltipComponent, GridComponent, LegendComponent]}
      option={{
        tooltip: {
          trigger: "axis",
          textStyle: { color: colors.textPrimary },
          backgroundColor: colors.creamBright,
          borderColor: colors.orangeBorder,
          borderWidth: 1,
          borderRadius: 4,
        },
        legend: {
          data: DISASTER_TYPES.map(name => t("report.types."+name, name)),
          textStyle: { color: colors.textPrimary, fontSize: 11 },
          top: 5,
          icon: "circle",
        },
        grid: { top: 35, bottom: 20, left: 10, right: 10, containLabel: true },
        xAxis: {
          type: "category",
          data: monthlyData.map(d => `M${d.month}`),
          axisLabel: { color: "#52646b", fontSize: 11 },
          axisLine: { lineStyle: { color: `${colors.textMuted}` } },
          axisTick: { show: false },
        },
        yAxis: {
          type: "value",
          axisLabel: { color: "#52646b", fontSize: 11 },
          splitLine: { lineStyle: { color: "rgba(0,0,0,0.05)" } },
        },
        series: DISASTER_TYPES.map(name => ({
          ...SERIES_DEFAULTS,
          name: t("report.types."+name, name),
          itemStyle: { color: TYPE_COLORS[name] },
          data: monthlyData.map(d => d[name]),
        })),
      }}
    />
  );
}
