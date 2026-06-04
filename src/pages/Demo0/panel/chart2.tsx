import Chart from "@/components/chart";
import { BarChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { mockData, getRegionBreakdown } from "@/disasterData";

export default function Chart2() {
  const regions = getRegionBreakdown(mockData);
  const sorted = Object.entries(regions).sort((a, b) => b[1].total - a[1].total).slice(0, 8);
  const names = sorted.map(([name]) => name);
  const totals = sorted.map(([, data]) => data.total);
  

  return (
    <Chart
      use={[BarChart, TooltipComponent, GridComponent]}
      option={{
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          textStyle: { color: "#fff" },
          backgroundColor: "rgba(18,22,36,0.8)",
          borderColor: "rgba(141,141,141,0.3)",
          borderWidth: 1,
          borderRadius: 4,
        },
        grid: { top: 10, bottom: 10, left: 10, right: 10, containLabel: true },
        xAxis: {
          type: "category",
          data: names,
          axisLabel: { color: "rgba(255,255,255,0.6)", fontSize: 9, rotate: 30 },
          axisLine: { lineStyle: { color: "rgba(255,255,255,0.1)" } },
          axisTick: { show: false },
        },
        yAxis: {
          type: "value",
          axisLabel: { color: "rgba(255,255,255,0.6)", fontSize: 10 },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.06)" } },
        },
        series: [
          {
            type: "bar",
            data: totals.map(v => ({
              value: v,
              itemStyle: { color: "#5E9EFF", borderRadius: [2, 2, 0, 0] },
            })),
            barWidth: 14,
          },
        ],
      }}
    />
  );
}
