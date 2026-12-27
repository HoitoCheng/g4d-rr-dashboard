import { useTranslation } from "react-i18next";
import { PieChart } from "echarts/charts";
import Chart from "@/components/chart";
import { TooltipComponent } from "echarts/components";
import { useDisasterStore } from "../stores/disaster";
import { getLandDegradationCounts } from "@/disasterData";

const DEGRADATION_COLORS: Record<string, string> = {
  Critical: "#EF4444", Severe: "#F97316", Moderate: "#EAB308", Low: "#22C55E",
};

export default function Chart5() {
  const { t } = useTranslation();
  const events = useDisasterStore((s) => s.events);
  const counts = getLandDegradationCounts(events as any);

  return (
    <Chart
      use={[PieChart, TooltipComponent]}
      option={{
        tooltip: {
          trigger: "item",
          textStyle: { color: "#5a4a42" },
          backgroundColor: "rgba(255,245,232,0.95)",
          borderColor: "rgba(255,145,0,0.3)",
          borderWidth: 1,
          borderRadius: 4,
          formatter: "{b}: {c} ({d}%)",
        },
        series: [{
          type: "pie",
          radius: ["30%", "60%"],
          center: ["50%", "55%"],
          avoidLabelOverlap: true,
          itemStyle: { borderRadius: 4, borderColor: "#fff5e8", borderWidth: 2 },
          label: { color: "#5a4a42", fontSize: 12 },
          labelLine: { lineStyle: { color: "rgba(0,0,0,0.15)" } },
          animationDuration: 1000,
          animationEasing: "cubicOut",
          data: Object.entries(counts).map(([name, value]) => ({
            name: t('metrics.' + name, name), value,
            itemStyle: { color: DEGRADATION_COLORS[name] || "#999" },
          })),
        }],
      }}
    />
  );
}
