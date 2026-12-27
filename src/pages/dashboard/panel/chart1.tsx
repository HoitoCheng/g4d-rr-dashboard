import Chart from "@/components/chart";
import { BarChart } from "echarts/charts";
import { TooltipComponent, GridComponent } from "echarts/components";
import { useDisasterStore } from "../stores/disaster";
import { getTypeCounts } from "@/disasterData";

const TYPE_COLORS: Record<string, string> = { Flood: "#3B82F6", Wildfire: "#F97316", Drought: "#EAB308" };

export default function Chart1() {
  const events = useDisasterStore((s) => s.events);
  const counts = getTypeCounts(events);
  const categories = Object.keys(counts);

  return (
    <Chart
      use={[BarChart, TooltipComponent, GridComponent]}
      option={{
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          textStyle: { color: "#5a4a42" },
          backgroundColor: "rgba(255,245,232,0.9)",
          borderColor: "rgba(255,145,0,0.3)",
          borderWidth: 1,
          borderRadius: 4,
        },
        grid: { top: 10, bottom: 10, left: 10, right: 10, containLabel: true },
        xAxis: {
          type: "category",
          data: categories,
          axisLabel: { color: "#5a4a42", fontSize: 13 },
          axisLine: { lineStyle: { color: "rgba(0,0,0,0.1)" } },
          axisTick: { show: false },
        },
        yAxis: {
          type: "value",
          axisLabel: { color: "#5a4a42", fontSize: 12 },
          splitLine: { lineStyle: { color: "rgba(0,0,0,0.06)" } },
        },
        series: [
          {
            type: "bar",
            data: categories.map(cat => ({
              value: counts[cat] ?? 0,
              itemStyle: { color: TYPE_COLORS[cat], borderRadius: [2, 2, 0, 0] },
            })),
            barWidth: 24,
            animationDuration: 800,
            animationEasing: "cubicOut",
          },
        ],
      }}
    />
  );
}
