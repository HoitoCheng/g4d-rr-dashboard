import { useEffect, useState } from "react";
import styled from "styled-components";
import Chart from "@/components/chart";
import { BarChart, LineChart } from "echarts/charts";
import {
  TooltipComponent,
  GridComponent,
} from "echarts/components";
import { useConfigStore } from "../stores";
import {
  fetchAllWeather,
  fetchDailyForecast,
  generateMockWeather,
  type WeatherPoint,
  type DailyForecast,
} from "@/services/weatherService";

const WeatherWrapper = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-template-rows: repeat(6, minmax(0, 1fr));
  gap: 20px;
  width: 100%;
  height: 100%;
  pointer-events: none;
`;

const Card = styled.div`
  position: relative;
  background: rgba(255, 245, 232, 0.88);
  border: 1px solid rgba(255, 145, 0, 0.3);
  padding: 14px;
  backdrop-filter: blur(6px);
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  pointer-events: auto;
  overflow: hidden;

  &::before {
    content: "";
    position: absolute;
    top: -1px;
    left: -1px;
    width: 10px;
    height: 10px;
    border-top: 2px solid #ea580c;
    border-left: 2px solid #ea580c;
  }
  &::after {
    content: "";
    position: absolute;
    bottom: -1px;
    right: -1px;
    width: 10px;
    height: 10px;
    border-bottom: 2px solid #ea580c;
    border-right: 2px solid #ea580c;
  }
`;

const CardTitle = styled.div`
  font-size: 15px;
  margin-bottom: 8px;
  padding-left: 8px;
  border-left: 3px solid #fdb961;
  color: #5a4a42;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-shrink: 0;

  span {
    font-size: 12px;
    color: rgba(0, 0, 0, 0.35);
    font-weight: normal;
  }
`;

const MetricRow = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  flex-shrink: 0;
`;

const Metric = styled.div`
  background: rgba(255, 255, 255, 0.55);
  border-radius: 6px;
  padding: 6px 10px;
  text-align: center;
  flex: 1;
`;

const MetricLabel = styled.div`
  font-size: 12px;
  color: #94a3b8;
  margin-bottom: 1px;
`;

const MetricValue = styled.div<{ $color?: string }>`
  font-size: 18px;
  font-weight: 700;
  color: ${(p) => p.$color || "#ea580c"};
  line-height: 1.2;
`;

const MetricUnit = styled.span`
  font-size: 12px;
  color: #94a3b8;
  margin-left: 1px;
  font-weight: normal;
`;

const ChartBox = styled.div`
  flex: 1;
  min-height: 0;
`;

const ScrollBox = styled.div`
  flex: 1;
  overflow-y: auto;
  font-size: 12px;
  color: #5a4a42;
`;

const CenterBox = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: #94a3b8;
  font-size: 12px;
`;

const CityRow = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 3px 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
  font-size: 12px;

  .city { color: #5a4a42; }
  .val { font-weight: 600; }
`;

function ChartCard(props: { use: any[]; option: any }) {
  return (
    <ChartBox>
      <Chart use={props.use} option={props.option} />
    </ChartBox>
  );
}

const BAR_COMMON = {
  tooltip: { trigger: "axis" as const, axisPointer: { type: "shadow" as const } },
  grid: { top: 8, bottom: 8, left: 5, right: 5, containLabel: true },
  xAxis: {
    type: "category" as const,
    axisLabel: { color: "#5a4a42", fontSize: 9, interval: 0, rotate: 30 },
    axisLine: { lineStyle: { color: "rgba(0,0,0,0.08)" } },
    axisTick: { show: false },
  },
  yAxis: {
    type: "value" as const,
    axisLabel: { color: "#94a3b8", fontSize: 9 },
    splitLine: { lineStyle: { color: "rgba(0,0,0,0.04)" } },
  },
};

function barOption(cats: string[], values: number[], color: string, unit = "") {
  return {
    ...BAR_COMMON,
    xAxis: { ...BAR_COMMON.xAxis, data: cats },
    series: [
      {
        type: "bar" as const,
        data: values.map((v) => ({
          value: v,
          itemStyle: { color, borderRadius: [2, 2, 0, 0] as any },
        })),
        barWidth: 14,
        label: {
          show: true,
          position: "top" as const,
          formatter: (p: any) => p.value + unit,
          fontSize: 9,
          color: "#94a3b8",
        },
      },
    ],
    tooltip: {
      trigger: "axis" as const,
      axisPointer: { type: "shadow" as const },
      formatter: (params: any) => `${params[0].name}: ${params[0].value}${unit}`,
    },
  };
}

const COLORS = {
  temp: "#ea580c", humid: "#3b82f6", wind: "#10b981",
  pressure: "#8b5cf6", rain: "#2563eb", cloud: "#64748b", vis: "#06b6d4",
};

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function WeatherGrid() {
  const template = useConfigStore((s) => s.weatherTemplate);
  const [weather, setWeather] = useState<WeatherPoint[]>(generateMockWeather);
  const [forecast, setForecast] = useState<DailyForecast[]>(() =>
    Array.from({ length: 10 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      return {
        date: d.toISOString().split("T")[0],
        tempMax: 28 + Math.round(Math.sin(i) * 5),
        tempMin: 18 + Math.round(Math.cos(i) * 3),
        precipitation: Math.max(0, Math.round(Math.random() * 15)),
        windSpeed: Math.round(5 + Math.random() * 20),
      };
    })
  );

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [w, f] = await Promise.all([fetchAllWeather(), fetchDailyForecast()]);
      if (cancelled) return;
      setWeather(w);
      setForecast(f);
    }
    load();
    return () => { cancelled = true; };
  }, [template]);

  const avg = (fn: (w: WeatherPoint) => number) =>
    weather.length ? weather.reduce((s, w) => s + fn(w), 0) / weather.length : 0;
  const avgT = avg((w) => w.temperature);
  const avgH = avg((w) => w.humidity);
  const avgW = avg((w) => w.windSpeed);
  const avgP = avg((w) => w.pressure);
  const avgV = avg((w) => w.visibility);
  const sumP = weather.reduce((s, w) => s + w.precipitation, 0);
  const maxP = Math.max(0.1, ...weather.map((w) => w.precipitation));

  const sorted = (fn: (w: WeatherPoint) => number, asc = false) =>
    [...weather].sort((a, b) => (asc ? fn(a) - fn(b) : fn(b) - fn(a)));
  const cityNames = (arr: WeatherPoint[]) => arr.map((w) => w.location.split(",")[0]);

  const G = ({ i, children }: { i: number; children: React.ReactNode }) => (
    <Card style={{ gridArea: ["1/1/3/2","3/1/5/2","5/1/7/2","1/4/3/5","3/4/5/5","5/4/7/5"][i] }}>{children}</Card>
  );

  if (template === 2) {
    return (
      <WeatherWrapper>
        {[0,1,2,3,4,5].map((i) => (
          <G key={i} i={i}>
            <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", color:"#94a3b8", fontSize:13 }}>
              <div style={{ fontSize:28, marginBottom:8 }}>🛰️</div>
              <div>Satellite Cloud Mode</div>
              <div style={{ fontSize:11, marginTop:4 }}>Cloud overlay active on map</div>
            </div>
          </G>
        ))}
      </WeatherWrapper>
    );
  }

  if (template === 0) {
    return (
      <WeatherWrapper>
        <G i={0}>
          <CardTitle>Temperature <span>TEMP</span></CardTitle>
          <MetricRow>
            <Metric><MetricLabel>Average</MetricLabel><MetricValue>{avgT.toFixed(1)}<MetricUnit>°C</MetricUnit></MetricValue></Metric>
            <Metric><MetricLabel>Max</MetricLabel><MetricValue $color="#ef4444">{(avgT+4).toFixed(1)}<MetricUnit>°C</MetricUnit></MetricValue></Metric>
            <Metric><MetricLabel>Min</MetricLabel><MetricValue $color="#3b82f6">{(avgT-4).toFixed(1)}<MetricUnit>°C</MetricUnit></MetricValue></Metric>
          </MetricRow>
          <ChartCard use={[BarChart,TooltipComponent,GridComponent]} option={barOption(cityNames(sorted((w)=>w.temperature).slice(0,8)), sorted((w)=>w.temperature).slice(0,8).map((w)=>Math.round(w.temperature)), COLORS.temp, "°C")} />
        </G>
        <G i={1}>
          <CardTitle>Humidity <span>MOISTURE</span></CardTitle>
          <MetricRow>
            <Metric><MetricLabel>Average</MetricLabel><MetricValue $color={COLORS.humid}>{avgH.toFixed(0)}<MetricUnit>%</MetricUnit></MetricValue></Metric>
            <Metric><MetricLabel>Comfort</MetricLabel><MetricValue $color="#10b981">{avgH>70?"Humid":avgH>40?"OK":"Dry"}</MetricValue></Metric>
          </MetricRow>
          <ChartCard use={[BarChart,TooltipComponent,GridComponent]} option={barOption(cityNames(sorted((w)=>w.humidity).slice(0,8)), sorted((w)=>w.humidity).slice(0,8).map((w)=>Math.round(w.humidity)), COLORS.humid, "%")} />
        </G>
        <G i={2}>
          <CardTitle>Wind <span>AIR FLOW</span></CardTitle>
          <MetricRow>
            <Metric><MetricLabel>Average</MetricLabel><MetricValue $color={COLORS.wind}>{avgW.toFixed(1)}<MetricUnit>km/h</MetricUnit></MetricValue></Metric>
            <Metric><MetricLabel>Gust</MetricLabel><MetricValue $color="#f97316">{(avgW*1.5).toFixed(1)}<MetricUnit>km/h</MetricUnit></MetricValue></Metric>
          </MetricRow>
          <ChartCard use={[BarChart,TooltipComponent,GridComponent]} option={barOption(cityNames(sorted((w)=>w.windSpeed).slice(0,8)), sorted((w)=>w.windSpeed).slice(0,8).map((w)=>Math.round(w.windSpeed)), COLORS.wind, "km/h")} />
        </G>
        <G i={3}>
          <CardTitle>Pressure <span>BARO</span></CardTitle>
          <MetricRow>
            <Metric><MetricLabel>Average</MetricLabel><MetricValue $color={COLORS.pressure}>{avgP.toFixed(0)}<MetricUnit>hPa</MetricUnit></MetricValue></Metric>
            <Metric><MetricLabel>Trend</MetricLabel><MetricValue $color="#10b981">Stable</MetricValue></Metric>
          </MetricRow>
          <ChartCard use={[BarChart,TooltipComponent,GridComponent]} option={barOption(cityNames(sorted((w)=>w.pressure).slice(0,8)), sorted((w)=>w.pressure).slice(0,8).map((w)=>w.pressure), COLORS.pressure, "hPa")} />
        </G>
        <G i={4}>
          <CardTitle>City Comparison <span>COMPARE</span></CardTitle>
          <ScrollBox>
            <div style={{fontSize:10,fontWeight:600,color:"#94a3b8",marginBottom:4}}>City · Temp · Humidity · Wind</div>
            {weather.slice(0,14).map((w,i)=>(
              <CityRow key={i}><span className="city">{w.location.split(",")[0]}</span><span className="val" style={{fontSize:11}}>{Math.round(w.temperature)}°C · {w.humidity}% · {Math.round(w.windSpeed)}km/h</span></CityRow>
            ))}
          </ScrollBox>
        </G>
        <G i={5}>
          <CardTitle>Cloud & Visibility <span>SKY</span></CardTitle>
          <MetricRow>
            <Metric><MetricLabel>Avg Cloud</MetricLabel><MetricValue $color={COLORS.cloud}>{avg((w)=>w.cloudCover).toFixed(0)}<MetricUnit>%</MetricUnit></MetricValue></Metric>
            <Metric><MetricLabel>Avg Visibility</MetricLabel><MetricValue $color={COLORS.vis}>{(avgV/1000).toFixed(1)}<MetricUnit>km</MetricUnit></MetricValue></Metric>
          </MetricRow>
          <ChartCard use={[BarChart,TooltipComponent,GridComponent]} option={barOption(cityNames(sorted((w)=>w.cloudCover).slice(0,8)), sorted((w)=>w.cloudCover).slice(0,8).map((w)=>Math.round(w.cloudCover)), COLORS.cloud, "%")} />
        </G>
      </WeatherWrapper>
    );
  }

  if (template === 1) {
    const byRain = sorted((w) => w.precipitation);
    return (
      <WeatherWrapper>
        <G i={0}>
          <CardTitle>Precipitation <span>RAIN</span></CardTitle>
          <MetricRow>
            <Metric><MetricLabel>Total</MetricLabel><MetricValue $color={COLORS.rain}>{sumP.toFixed(1)}<MetricUnit>mm</MetricUnit></MetricValue></Metric>
            <Metric><MetricLabel>Max</MetricLabel><MetricValue $color={COLORS.humid}>{maxP.toFixed(1)}<MetricUnit>mm</MetricUnit></MetricValue></Metric>
            <Metric><MetricLabel>Average</MetricLabel><MetricValue>{(sumP/Math.max(1,weather.length)).toFixed(1)}<MetricUnit>mm</MetricUnit></MetricValue></Metric>
          </MetricRow>
          <ChartCard use={[BarChart,TooltipComponent,GridComponent]} option={barOption(cityNames(byRain.slice(0,8)), byRain.slice(0,8).map((w)=>+w.precipitation.toFixed(1)), COLORS.rain, "mm")} />
        </G>
        <G i={1}>
          <CardTitle>Rain Stats <span>SUMMARY</span></CardTitle>
          <div style={{flex:1,display:"flex",flexDirection:"column",justifyContent:"center",gap:12}}>
            <MetricRow>
              <Metric><MetricLabel>Rainy (&gt;0.5mm)</MetricLabel><MetricValue $color={COLORS.rain}>{weather.filter((w)=>w.precipitation>0.5).length}<MetricUnit>/ {weather.length}</MetricUnit></MetricValue></Metric>
              <Metric><MetricLabel>Dry Cities</MetricLabel><MetricValue $color="#f97316">{weather.filter((w)=>w.precipitation<0.1).length}<MetricUnit>/ {weather.length}</MetricUnit></MetricValue></Metric>
            </MetricRow>
          </div>
        </G>
        <G i={2}>
          <CardTitle>24h Detail <span>ALL CITIES</span></CardTitle>
          <ScrollBox>
            {byRain.map((w,i)=>(
              <CityRow key={i}><span className="city">{w.location.split(",")[0]}</span><span className="val" style={{color:w.precipitation>2?COLORS.rain:w.precipitation>0.1?"#eab308":"#94a3b8"}}>{w.precipitation.toFixed(1)}mm</span></CityRow>
            ))}
          </ScrollBox>
        </G>
        <G i={3}>
          <CardTitle>Humidity Levels <span>WETNESS</span></CardTitle>
          <ChartCard use={[BarChart,TooltipComponent,GridComponent]} option={barOption(cityNames(sorted((w)=>w.humidity).slice(0,8)), sorted((w)=>w.humidity).slice(0,8).map((w)=>Math.round(w.humidity)), COLORS.humid, "%")} />
        </G>
        <G i={4}>
          <CardTitle>Cloud vs Rain <span>CORRELATION</span></CardTitle>
          <ChartCard use={[BarChart,TooltipComponent,GridComponent]} option={{...BAR_COMMON, xAxis:{...BAR_COMMON.xAxis, data:cityNames(sorted((w)=>w.cloudCover).slice(0,7))}, series:[{type:"bar",name:"Cloud %",data:sorted((w)=>w.cloudCover).slice(0,7).map((w)=>({value:Math.round(w.cloudCover),itemStyle:{color:COLORS.cloud}})), barWidth:8},{type:"bar",name:"Rain mm",data:sorted((w)=>w.cloudCover).slice(0,7).map((w)=>({value:+w.precipitation.toFixed(1),itemStyle:{color:COLORS.rain}})), barWidth:8}], tooltip:{trigger:"axis" as const, axisPointer:{type:"shadow" as const}}}} />
        </G>
        <G i={5}>
          <CardTitle>Total Rainfall <span>TOTAL</span></CardTitle>
          <CenterBox>
            <div style={{fontSize:44,fontWeight:700,color:COLORS.rain}}>{sumP.toFixed(1)}</div>
            <div style={{fontSize:13,color:"#94a3b8",marginTop:4}}>Total Precipitation (mm)</div>
            <div style={{fontSize:12,color:"#5a4a42",marginTop:8}}>Across {weather.length} cities</div>
          </CenterBox>
        </G>
      </WeatherWrapper>
    );
  }

  if (template === 3) {
    const dates = forecast.map((d,i)=>i===0?"Today":dayNames[new Date(d.date).getDay()]);
    return (
      <WeatherWrapper>
        <G i={0}>
          <CardTitle>7-Day Forecast <span>FORECAST</span></CardTitle>
          <ChartCard use={[BarChart,TooltipComponent,GridComponent]} option={{...BAR_COMMON, xAxis:{...BAR_COMMON.xAxis,data:dates.slice(0,7)}, tooltip:{trigger:"axis" as const, axisPointer:{type:"shadow" as const}, formatter:(params:any)=>{const d=forecast[params[0].dataIndex];return `${dates[params[0].dataIndex]}: ${d.tempMax}°/${d.tempMin}° · ${d.precipitation}mm`}}, series:[{type:"bar",name:"High",data:forecast.slice(0,7).map((d)=>({value:d.tempMax,itemStyle:{color:COLORS.temp}})), barWidth:10},{type:"bar",name:"Low",data:forecast.slice(0,7).map((d)=>({value:d.tempMin,itemStyle:{color:COLORS.humid}})), barWidth:10}]}} />
        </G>
        <G i={1}>
          <CardTitle>Statistics <span>STATS</span></CardTitle>
          <div style={{flex:1,display:"flex",flexDirection:"column",justifyContent:"center",gap:10}}>
            <MetricRow><Metric><MetricLabel>Max Temp</MetricLabel><MetricValue $color="#ef4444">{Math.max(...forecast.map((d)=>d.tempMax))}<MetricUnit>°C</MetricUnit></MetricValue></Metric><Metric><MetricLabel>Min Temp</MetricLabel><MetricValue $color={COLORS.humid}>{Math.min(...forecast.map((d)=>d.tempMin))}<MetricUnit>°C</MetricUnit></MetricValue></Metric></MetricRow>
            <MetricRow><Metric><MetricLabel>Total Rain</MetricLabel><MetricValue $color={COLORS.rain}>{forecast.reduce((s,d)=>s+d.precipitation,0).toFixed(1)}<MetricUnit>mm</MetricUnit></MetricValue></Metric><Metric><MetricLabel>Rainy Days</MetricLabel><MetricValue $color={COLORS.humid}>{forecast.filter((d)=>d.precipitation>1).length}<MetricUnit>/ {forecast.length}</MetricUnit></MetricValue></Metric></MetricRow>
          </div>
        </G>
        <G i={2}>
          <CardTitle>High Trend <span>TREND</span></CardTitle>
          <ChartCard use={[LineChart,BarChart,TooltipComponent,GridComponent]} option={{...BAR_COMMON, xAxis:{...BAR_COMMON.xAxis,data:dates.slice(0,7)}, yAxis:{...BAR_COMMON.yAxis, min:Math.min(...forecast.map((d)=>d.tempMin))-2}, series:[{type:"line",data:forecast.slice(0,7).map((d)=>d.tempMax), smooth:true, lineStyle:{color:COLORS.temp,width:2}, itemStyle:{color:COLORS.temp}, areaStyle:{color:{type:"linear",x:0,y:0,x2:0,y2:1,colorStops:[{offset:0,color:"rgba(234,88,12,0.25)"},{offset:1,color:"rgba(234,88,12,0.02)"}]}}}]}} />
        </G>
        <G i={3}>
          <CardTitle>Rain Forecast <span>PRECIP</span></CardTitle>
          <ChartCard use={[BarChart,TooltipComponent,GridComponent]} option={barOption(dates.slice(0,7), forecast.slice(0,7).map((d)=>+d.precipitation.toFixed(1)), COLORS.rain, "mm")} />
        </G>
        <G i={4}>
          <CardTitle>Wind Forecast <span>WIND</span></CardTitle>
          <ChartCard use={[BarChart,TooltipComponent,GridComponent]} option={barOption(dates.slice(0,7), forecast.slice(0,7).map((d)=>Math.round(d.windSpeed)), COLORS.wind, "km/h")} />
        </G>
        <G i={5}>
          <CardTitle>10-Day Summary <span>OVERVIEW</span></CardTitle>
          <CenterBox>
            <MetricRow style={{width:"100%"}}><Metric><MetricLabel>Avg High</MetricLabel><MetricValue>{(forecast.reduce((s,d)=>s+d.tempMax,0)/forecast.length).toFixed(1)}<MetricUnit>°C</MetricUnit></MetricValue></Metric><Metric><MetricLabel>Avg Low</MetricLabel><MetricValue $color={COLORS.humid}>{(forecast.reduce((s,d)=>s+d.tempMin,0)/forecast.length).toFixed(1)}<MetricUnit>°C</MetricUnit></MetricValue></Metric></MetricRow>
            <MetricRow style={{width:"100%"}}><Metric><MetricLabel>Total Rain</MetricLabel><MetricValue $color={COLORS.rain}>{forecast.reduce((s,d)=>s+d.precipitation,0).toFixed(1)}<MetricUnit>mm</MetricUnit></MetricValue></Metric><Metric><MetricLabel>Windy Days</MetricLabel><MetricValue $color={COLORS.wind}>{forecast.filter((d)=>d.windSpeed>25).length}<MetricUnit>/ {forecast.length}</MetricUnit></MetricValue></Metric></MetricRow>
          </CenterBox>
        </G>
      </WeatherWrapper>
    );
  }

  const heatRisk = weather.filter((w) => w.temperature > 35).length;
  const strongWind = weather.filter((w) => w.windSpeed > 30).length;
  const lowVis = weather.filter((w) => w.visibility < 4000).length;
  return (
    <WeatherWrapper>
      <G i={0}>
        <CardTitle>Alerts Overview <span>WARNINGS</span></CardTitle>
        <div style={{flex:1,display:"flex",flexDirection:"column",justifyContent:"center",gap:10}}>
          <MetricRow><Metric><MetricLabel>Heat (&gt;35°C)</MetricLabel><MetricValue $color="#ef4444">{heatRisk}<MetricUnit>cities</MetricUnit></MetricValue></Metric><Metric><MetricLabel>Strong Wind</MetricLabel><MetricValue $color="#f97316">{strongWind}<MetricUnit>cities</MetricUnit></MetricValue></Metric></MetricRow>
          <MetricRow><Metric><MetricLabel>Low Vis</MetricLabel><MetricValue $color={COLORS.vis}>{lowVis}<MetricUnit>cities</MetricUnit></MetricValue></Metric></MetricRow>
        </div>
      </G>
      <G i={1}>
        <CardTitle>Temperature Extremes <span>HEAT</span></CardTitle>
        <ChartCard use={[BarChart,TooltipComponent,GridComponent]} option={barOption(cityNames(sorted((w)=>w.temperature).slice(0,8)), sorted((w)=>w.temperature).slice(0,8).map((w)=>Math.round(w.temperature)), COLORS.temp, "°C")} />
      </G>
      <G i={2}>
        <CardTitle>Wind & Visibility <span>HAZARD</span></CardTitle>
        <ChartCard use={[BarChart,TooltipComponent,GridComponent]} option={{...BAR_COMMON, xAxis:{...BAR_COMMON.xAxis,data:cityNames(sorted((w)=>w.windSpeed).slice(0,7))}, series:[{type:"bar",name:"Wind",data:sorted((w)=>w.windSpeed).slice(0,7).map((w)=>({value:Math.round(w.windSpeed),itemStyle:{color:COLORS.wind}})), barWidth:8},{type:"bar",name:"Vis(km)",data:sorted((w)=>w.windSpeed).slice(0,7).map((w)=>({value:+(w.visibility/1000).toFixed(1),itemStyle:{color:COLORS.vis}})), barWidth:8}], tooltip:{trigger:"axis" as const, axisPointer:{type:"shadow" as const}}}} />
      </G>
      <G i={3}>
        <CardTitle>Visibility <span>VIS</span></CardTitle>
        <MetricRow>
          <Metric><MetricLabel>Average</MetricLabel><MetricValue $color={COLORS.vis}>{(avgV/1000).toFixed(1)}<MetricUnit>km</MetricUnit></MetricValue></Metric>
          <Metric><MetricLabel>Cloud Cover</MetricLabel><MetricValue $color={COLORS.cloud}>{avg((w)=>w.cloudCover).toFixed(0)}<MetricUnit>%</MetricUnit></MetricValue></Metric>
        </MetricRow>
        <ChartCard use={[BarChart,TooltipComponent,GridComponent]} option={barOption(cityNames(sorted((w)=>w.visibility).slice(0,8)), sorted((w)=>w.visibility).slice(0,8).map((w)=>+(w.visibility/1000).toFixed(1)), COLORS.vis, "km")} />
      </G>
      <G i={4}>
        <CardTitle>Full Comparison <span>ALL</span></CardTitle>
        <ScrollBox>
          <div style={{fontSize:10,fontWeight:600,color:"#94a3b8",marginBottom:4}}>City · Temp · Wind · Vis · Cloud</div>
          {weather.slice(0,12).map((w,i)=>(
            <CityRow key={i}><span className="city">{w.location.split(",")[0]}</span><span className="val" style={{fontSize:11}}>{Math.round(w.temperature)}°C · {Math.round(w.windSpeed)}km · {(w.visibility/1000).toFixed(1)}km · {w.cloudCover}%</span></CityRow>
          ))}
        </ScrollBox>
      </G>
      <G i={5}>
        <CardTitle>Alerts Detail <span>ALERTS</span></CardTitle>
        <CenterBox>
          <div style={{fontSize:13,color:"#5a4a42",lineHeight:1.8}}>
            {heatRisk>0?<div>🔴 Heat: {heatRisk} cities &gt;35°C</div>:<div>✅ No extreme heat</div>}
            {strongWind>0?<div>🟡 Wind: {strongWind} cities</div>:<div>✅ No strong wind</div>}
            {lowVis>0?<div>🟠 Low vis: {lowVis} cities</div>:<div>✅ Normal visibility</div>}
          </div>
        </CenterBox>
      </G>
    </WeatherWrapper>
  );
}
