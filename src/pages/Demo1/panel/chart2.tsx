import Chart from "@/components/chart";
import { BarChart } from "echarts/charts";
import { TooltipComponent, GridComponent } from "echarts/components";
import { useDisasterStore } from "../stores/disaster";
import { getRegionBreakdown } from "@/disasterData";

export default function Chart2() {
  const events = useDisasterStore((s) => s.events);
  const regions = getRegionBreakdown(events);
  const sorted = Object.entries(regions).sort((a, b) => b[1].total - a[1].total).slice(0, 8);
  const names = sorted.map(([name]) => name);
  const totals = sorted.map(([, d]) => d.total);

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
          borderWidth: 1,
          borderRadius: 4,
        },
        grid: { top: 10, bottom: 60, left: 10, right: 10, containLabel: true },
        xAxis: {
          type: "category",
          data: names,
          axisLabel: { color: "#5a4a42", fontSize: 11, rotate: 45, interval: 0 },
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
            data: totals.map(v => ({
              value: v,
              itemStyle: { color: "#F97316", borderRadius: [2, 2, 0, 0] },
            })),
            barWidth: 16,
            animationDuration: 800,
            animationEasing: "cubicOut",
          },
        ],
      }}
    />
  );
}
