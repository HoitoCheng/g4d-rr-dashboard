import Chart from "@/components/chart";
import { BarChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { mockData, getTypeCounts } from "@/disasterData";

const DISASTER_COLORS = { Flood: "#3B82F6", Wildfire: "#F97316", Drought: "#EAB308" };


export default function Chart1() {
  const counts = getTypeCounts(mockData);
  const categories = Object.keys(counts);
  const values = Object.values(counts);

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
          data: categories,
          axisLabel: { color: "rgba(255,255,255,0.6)", fontSize: 11 },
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
            data: categories.map((cat, i) => ({
              value: values[i],
              itemStyle: {
                color: (DISASTER_COLORS as any)[cat],
                borderRadius: [2, 2, 0, 0],
              },
            })),
            barWidth: 20,
          },
        ],
      }}
    />
  );
}
