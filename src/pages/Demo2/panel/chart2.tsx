import { useRef, useMemo } from "react";
import useRafInterval from "@/hooks/useRafInterval";
import Chart from "@/components/chart";
import type { ComposeOption, EChartsType } from "echarts/core";
import { LineChart, type LineSeriesOption } from "echarts/charts";
import {
  DataZoomComponent,
  GridComponent,
  LegendComponent,
  MarkPointComponent,
  TooltipComponent,
  type DataZoomComponentOption,
  type GridComponentOption,
  type LegendComponentOption,
  type MarkPointComponentOption,
  type TooltipComponentOption,
} from "echarts/components";
import { useConfigStore } from "../stores";
import { getEnvStats } from "@/disasterData";

type LineOption = ComposeOption<
  LineSeriesOption | TooltipComponentOption | GridComponentOption | LegendComponentOption | DataZoomComponentOption | MarkPointComponentOption
>;

const colors = ["#3061DB", "#BDCFFF"];

export default function Chart2() {
  const events = useConfigStore((s) => s.events);
  const chartRef = useRef<EChartsType>(null);
  const xLength = useRef(0);

  const stats = useMemo(() => getEnvStats(events), [events]);

  // Generate environmental trend data based on current events
  const { categories, ndviData, moistureData } = useMemo(() => {
    const cats: string[] = [];
    const ndvi: number[] = [];
    const moisture: number[] = [];
    for (let i = 0; i < 30; i++) {
      cats.push(`${i + 1}`.padStart(2, "0"));
      const baseNdvi = parseFloat(stats.avgNdvi) || 0.3;
      const baseMoist = stats.avgMoisture || 40;
      ndvi.push(Math.round((baseNdvi + (Math.random() - 0.5) * 0.2) * 100) / 100);
      moisture.push(Math.round(baseMoist + (Math.random() - 0.5) * 20));
    }
    return { categories: cats, ndviData: ndvi, moistureData: moisture };
  }, [stats]);

  useRafInterval(() => {
    if (chartRef.current) {
      chartRef.current?.dispatchAction({
        type: "dataZoom",
        startValue: xLength.current,
        endValue: xLength.current + 8,
      });
      xLength.current = (xLength.current + 1) % (categories.length - 8);
    }
  }, 2_000);

  return (
    <Chart<LineOption>
      ref={chartRef}
      use={[LineChart, TooltipComponent, GridComponent, LegendComponent, DataZoomComponent, MarkPointComponent]}
      option={{
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          textStyle: { color: "rgba(255, 255, 255,0.8)" },
          backgroundColor: "rgba(0, 0, 0,0.8)",
          borderColor: colors[1],
          borderWidth: 1,
          borderRadius: 8,
        },
        grid: { top: 16, bottom: 16, left: 16, right: 16, outerBoundsMode: "same" },
        legend: {
          right: 16,
          top: 0,
          data: [
            { name: "NDVI", icon: "none", textStyle: { color: colors[0] } },
            { name: "Soil Moisture", icon: "none", textStyle: { color: colors[1] } },
          ],
        },
        calculable: true,
        xAxis: {
          type: "category",
          boundaryGap: false,
          axisLine: { lineStyle: { color: "rgba(255, 255, 255, 0.1)" } },
          axisLabel: { interval: 0, color: "rgba(255, 255, 255, 0.6)" },
          splitLine: { show: false },
          axisTick: { show: false },
          data: categories,
        },
        yAxis: {
          type: "value",
          axisLabel: { interval: 0, color: "rgba(255, 255, 255, 0.6)" },
          splitLine: { show: false },
          axisLine: { show: true, lineStyle: { color: "rgba(255, 255, 255, 0.1)" } },
        },
        dataZoom: { type: "slider", show: false, realtime: true, startValue: 0, endValue: 8 },
        series: [
          {
            name: "NDVI",
            type: "line",
            symbol: "none",
            smooth: true,
            itemStyle: { color: colors[0] },
            areaStyle: {
              color: {
                type: "linear",
                x: 0, y: 0, x2: 0, y2: 1,
                colorStops: [
                  { offset: 0, color: colors[0] },
                  { offset: 1, color: "rgba(0,0,0,0.1)" },
                ],
                global: false,
              },
            },
            markPoint: {
              symbol: "rect",
              symbolSize: [50, 20],
              symbolOffset: [0, -10],
              label: { color: "#ffffff" },
              data: [{ type: "max", name: "Max" }],
            },
            data: ndviData,
          },
          {
            name: "Soil Moisture",
            type: "line",
            symbol: "none",
            smooth: true,
            itemStyle: { color: colors[1] },
            areaStyle: {
              color: {
                type: "linear",
                x: 0, y: 0, x2: 0, y2: 1,
                colorStops: [
                  { offset: 0, color: colors[1] },
                  { offset: 1, color: "rgba(255,255,255,0.1)" },
                ],
                global: false,
              },
            },
            markPoint: {
              symbol: "rect",
              symbolSize: [50, 20],
              symbolOffset: [0, -10],
              label: { color: "#ffffff" },
              data: [{ type: "max", name: "Max" }],
            },
            data: moistureData,
          },
        ],
      }}
    />
  );
}
