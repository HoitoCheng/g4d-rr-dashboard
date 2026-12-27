import { useTranslation } from "react-i18next";
import Chart from "@/components/chart";
import { BarChart } from "echarts/charts";
import { TooltipComponent, GridComponent } from "echarts/components";
import NumberAnimation from "@/components/numberAnimation";
import { useDisasterStore } from "../stores/disaster";
import { getAvgEnvIndex, getEnvStats } from "@/disasterData";

export default function Chart4() {
  const { t } = useTranslation();
  const events = useDisasterStore((s) => s.events);
  const avgEnv = getAvgEnvIndex(events);
  const envStats = getEnvStats(events);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", color: "#5a4a42" }}>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", marginBottom: 8 }}>
        <div style={{ textAlign: "center" }}>
          <NumberAnimation value={avgEnv} duration={1.5} options={{}} style={{ fontSize: 28, fontWeight: 700, color: "#EA580C" }} />
          <div style={{ fontSize: 12, color: "rgba(0,0,0,0.4)" }}>{t("metrics.avg", "Avg Env Index")}</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <NumberAnimation value={Math.round(Number(envStats.avgNdvi) * 100)} duration={1.5} options={{}} style={{ fontSize: 28, fontWeight: 700, color: "#22C55E" }} />
          <div style={{ fontSize: 12, color: "rgba(0,0,0,0.4)" }}>NDVI %</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <NumberAnimation value={envStats.avgMoisture} duration={1.5} options={{}} style={{ fontSize: 28, fontWeight: 700, color: "#3B82F6" }} />
          <div style={{ fontSize: 12, color: "rgba(0,0,0,0.4)" }}>{t("metrics.soil", "Soil H₂O")}</div>
        </div>
      </div>
      <Chart
        use={[BarChart, TooltipComponent, GridComponent]}
        option={{
          grid: { top: 5, bottom: 5, left: 5, right: 5, containLabel: true },
          xAxis: {
            type: "category",
            data: ["NDVI", t("metrics.soil", "Moisture"), t("metrics.stress", "Water Stress")],
            axisLabel: { color: "#5a4a42", fontSize: 11 },
            axisLine: { lineStyle: { color: "rgba(0,0,0,0.1)" } },
            axisTick: { show: false },
          },
          yAxis: {
            type: "value", max: 100,
            axisLabel: { color: "#5a4a42", fontSize: 11 },
            splitLine: { lineStyle: { color: "rgba(0,0,0,0.05)" } },
          },
          series: [{
            type: "bar",
            barWidth: 16,
            animationDuration: 800,
            animationEasing: "cubicOut",
            data: [
              { value: Math.round(Number(envStats.avgNdvi) * 100), itemStyle: { color: "#22C55E" } },
              { value: envStats.avgMoisture, itemStyle: { color: "#3B82F6" } },
              { value: envStats.avgWaterStress, itemStyle: { color: "#F97316" } },
            ],
          }],
        }}
      />
    </div>
  );
}
