import Chart from "@/components/chart";
import { BarChart } from "echarts/charts";
import { TooltipComponent, GridComponent } from "echarts/components";
import { useDisasterStore } from "../stores/disaster";
import { getRiskCounts } from "@/disasterData";

const RISK_COLORS: Record<string, string> = { High: "#EF4444", Medium: "#EAB308", Low: "#22C55E" };

export default function Chart6() {
  const events = useDisasterStore((s) => s.events);
  const counts = getRiskCounts(events as any);

  return (
    <Chart
      use={[BarChart, TooltipComponent, GridComponent]}
      option={{
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          textStyle: { color: "#5a4a42" },
          backgroundColor: "rgba(255,245,232,0.95)",
          borderColor: "rgba(255,145,0,0.3)",
          borderRadius: 4,
        },
        grid: { top: 5, bottom: 5, left: 10, right: 10, containLabel: true },
        xAxis: {
          type: "category",
          data: Object.keys(counts),
          axisLabel: { color: "#5a4a42", fontSize: 13 },
          axisLine: { lineStyle: { color: "rgba(0,0,0,0.1)" } },
          axisTick: { show: false },
        },
        yAxis: {
          type: "value",
          axisLabel: { color: "#5a4a42", fontSize: 12 },
          splitLine: { lineStyle: { color: "rgba(0,0,0,0.05)" } },
        },
        series: [{
          type: "bar",
          barWidth: 24,
          animationDuration: 800,
          animationEasing: "cubicOut",
          data: Object.entries(counts).map(([name, value]) => ({
            value,
            itemStyle: { color: RISK_COLORS[name], borderRadius: [2, 2, 0, 0] },
          })),
        }],
      }}
    />
  );
}
