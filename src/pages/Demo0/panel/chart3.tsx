import Chart from "@/components/chart";
import { PieChart } from "echarts/charts";
import { TooltipComponent } from "echarts/components";
import { mockData, getRiskCounts } from "@/disasterData";

const RISK_COLORS: Record<string, string> = { High: "#EF4444", Medium: "#EAB308", Low: "#22C55E" };

export default function Chart3() {
  const counts = getRiskCounts(mockData);

  return (
    <Chart
      use={[PieChart, TooltipComponent]}
      option={{
        tooltip: {
          trigger: "item",
          textStyle: { color: "#fff" },
          backgroundColor: "rgba(18,22,36,0.8)",
          borderColor: "rgba(141,141,141,0.3)",
          borderWidth: 1,
          borderRadius: 4,
          formatter: "{b}: {c} ({d}%)",
        },
        series: [
          {
            type: "pie",
            radius: ["35%", "62%"],
            center: ["50%", "50%"],
            avoidLabelOverlap: true,
            itemStyle: { borderRadius: 4, borderColor: "rgba(18,22,36,0.8)", borderWidth: 2 },
            label: { color: "rgba(255,255,255,0.7)", fontSize: 10 },
            labelLine: { lineStyle: { color: "rgba(255,255,255,0.2)" } },
            data: Object.entries(counts).map(([name, value]) => ({
              name,
              value,
              itemStyle: { color: RISK_COLORS[name] },
            })),
          },
        ],
      }}
    />
  );
}
