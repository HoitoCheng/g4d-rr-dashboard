import { RadarChart, type RadarSeriesOption } from "echarts/charts";
import Chart from "@/components/chart";
import type { ComposeOption } from "echarts/core";
import {
  LegendComponent,
  TooltipComponent,
  type LegendComponentOption,
  type TooltipComponentOption,
} from "echarts/components";
import { useConfigStore } from "../stores";
import { getRegionBreakdown } from "@/disasterData";
import { useMemo } from "react";

type RadarOption = ComposeOption<
  RadarSeriesOption | TooltipComponentOption | LegendComponentOption
>;

export default function Chart5() {
  const events = useConfigStore((s) => s.events);
  const regions = useMemo(() => getRegionBreakdown(events), [events]);

  const { indicator, values } = useMemo(() => {
    const sorted = Object.entries(regions)
      .sort(([, a], [, b]) => b.total - a.total)
      .slice(0, 5);
    return {
      indicator: sorted.map(([name, _]) => ({
        name,
        max: Math.max(...sorted.map(([, v]) => v.total), 10),
      })),
      values: sorted.map(([_, v]) => v.total),
    };
  }, [regions]);

  return (
    <Chart<RadarOption>
      use={[RadarChart, TooltipComponent, LegendComponent]}
      option={{
        radar: {
          center: ["50%", "50%"],
          radius: "100%",
          axisName: { color: "#BCDCFF" },
          axisNameGap: 0,
          indicator,
          splitLine: { show: false },
          splitArea: { show: false },
          axisLine: { show: false },
        },
        series: [
          {
            type: "radar",
            data: [values],
            label: {
              show: true,
              formatter: "{c}",
              color: "#bdcfff",
              align: "right",
              distance: 10,
            },
            symbolSize: [6, 6],
            lineStyle: { width: 0 },
            areaStyle: { color: "#bdcfff", opacity: 0.6 },
          },
          ...[1000, 900, 800, 700, 600, 500, 400].map((v) => ({
            type: "radar" as const,
            data: [[v, v, v, v, v]],
            symbol: "none" as const,
            lineStyle: { width: 0 },
            itemStyle: { color: v === 1000 ? "#4175F5" : v === 900 ? "#2C72C8" : "#3061DB" },
            areaStyle: { color: "#3061DB", opacity: Math.max(0.06, 0.19 - (1000 - v) * 0.0002) },
          })),
        ],
      }}
    />
  );
}
