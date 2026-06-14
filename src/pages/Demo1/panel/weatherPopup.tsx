import { useEffect, useState } from "react";
import styled from "styled-components";
import { useConfigStore } from "../stores";
import {
  fetchAllWeather,
  fetchDailyForecast,
  type WeatherPoint,
  type DailyForecast,
} from "@/services/weatherService";

const Wrapper = styled.div`
  position: absolute;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
`;

const Card = styled.div`
  background: rgba(255, 245, 232, 0.65);
  border: 1px solid rgba(255, 145, 0, 0.3);
  backdrop-filter: blur(4px);
  border-radius: 8px;
  padding: 20px 28px;
  pointer-events: auto;
  min-width: 420px;
  max-width: 560px;
  max-height: 70vh;
  overflow-y: auto;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
`;

const Title = styled.div`
  font-size: 20px;
  font-weight: 700;
  color: #5a4a42;
  margin-bottom: 4px;
  padding-left: 10px;
  border-left: 4px solid #fdb961;
`;

const Subtitle = styled.div`
  font-size: 10px;
  color: rgba(0, 0, 0, 0.4);
  margin-bottom: 14px;
  padding-left: 10px;
  border-left: 4px solid #fdb961;
`;

const Row = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 8px;
`;

const Cell = styled.div`
  background: rgba(255, 255, 255, 0.6);
  border-radius: 6px;
  padding: 6px 12px;
  text-align: center;
  flex: 1;
  min-width: 80px;

  .label {
    font-size: 9px;
    color: #94a3b8;
    margin-bottom: 2px;
  }
  .value {
    font-size: 16px;
    font-weight: 700;
    color: #ea580c;
  }
  .unit {
    font-size: 9px;
    color: #94a3b8;
    margin-left: 1px;
  }
`;

const ScrollList = styled.div`
  max-height: 200px;
  overflow-y: auto;
  font-size: 10px;
  color: #5a4a42;
`;

const CityRow = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 2px 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
  font-size: 10px;

  .city {
    color: #5a4a42;
  }
  .val {
    font-weight: 600;
  }
`;

function MiniCell({
  label,
  value,
  unit,
  color,
}: {
  label: string;
  value: string;
  unit?: string;
  color?: string;
}) {
  return (
    <Cell>
      <div className="label">{label}</div>
      <div className="value" style={{ color: color || "#ea580c" }}>
        {value}
        {unit && <span className="unit">{unit}</span>}
      </div>
    </Cell>
  );
}

const LABELS: Record<number, [string, string]> = {
  0: ["Live Weather", "Real-time temperature, humidity, wind"],
  1: ["Rainfall Radar", "Hourly rainfall, accumulation"],
  3: ["7-Day Forecast", "Extended weather outlook"],
  4: ["Special Weather", "Heat, wind, visibility alerts"],
};

export default function WeatherPopup() {
  const template = useConfigStore((s) => s.weatherTemplate);
  const [weather, setWeather] = useState<WeatherPoint[]>([]);
  const [forecast, setForecast] = useState<DailyForecast[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [w, f] = await Promise.all([
        fetchAllWeather(),
        fetchDailyForecast(),
      ]);
      if (cancelled) return;
      setWeather(w);
      setForecast(f);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [template]);

  const avg = (fn: (w: WeatherPoint) => number) =>
    weather.length
      ? weather.reduce((s, w) => s + fn(w), 0) / weather.length
      : 0;
  const avgT = avg((w) => w.temperature);
  const avgH = avg((w) => w.humidity);
  const avgW = avg((w) => w.windSpeed);
  const avgP = avg((w) => w.pressure);
  const sumP = weather.reduce((s, w) => s + w.precipitation, 0);
  const avgV = avg((w) => w.visibility);
  const avgC = avg((w) => w.cloudCover);

  const MAX_P = Math.max(0.1, ...weather.map((w) => w.precipitation));
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const label = LABELS[template] ?? ["Weather Data", ""];

  function renderBody() {
    if (template === 0) {
      return (
        <>
          <Row>
            <MiniCell label="Avg Temp" value={avgT.toFixed(1)} unit="°C" />
            <MiniCell label="Humidity" value={avgH.toFixed(0)} unit="%" color="#3b82f6" />
            <MiniCell label="Wind" value={avgW.toFixed(1)} unit="km/h" color="#10b981" />
          </Row>
          <Row>
            <MiniCell label="Pressure" value={avgP.toFixed(0)} unit="hPa" color="#8b5cf6" />
            <MiniCell label="Visibility" value={(avgV / 1000).toFixed(1)} unit="km" color="#06b6d4" />
            <MiniCell label="Cloud Cover" value={avgC.toFixed(0)} unit="%" color="#64748b" />
          </Row>
          <ScrollList>
            <div style={{ fontWeight: 600, color: "#94a3b8", marginBottom: 4, fontSize: 10 }}>
              City · Temp · Humidity · Wind
            </div>
            {weather.slice(0, 10).map((w, i) => (
              <CityRow key={i}>
                <span className="city">{w.location.split(",")[0]}</span>
                <span className="val">
                  {Math.round(w.temperature)}°C · {w.humidity}% · {Math.round(w.windSpeed)}km/h
                </span>
              </CityRow>
            ))}
          </ScrollList>
        </>
      );
    }

    if (template === 1) {
      return (
        <>
          <Row>
            <MiniCell label="Total Rain" value={sumP.toFixed(1)} unit="mm" color="#3b82f6" />
            <MiniCell label="Max Rain" value={MAX_P.toFixed(1)} unit="mm" color="#2563eb" />
            <MiniCell label="Rainy Cities" value={weather.filter((w) => w.precipitation > 0.5).length.toString()} unit={`/ ${weather.length}`} color="#06b6d4" />
          </Row>
          <ScrollList>
            <div style={{ fontWeight: 600, color: "#94a3b8", marginBottom: 4, fontSize: 10 }}>
              City · Precipitation Rank
            </div>
            {weather
              .sort((a, b) => b.precipitation - a.precipitation)
              .slice(0, 10)
              .map((w, i) => (
                <CityRow key={i}>
                  <span className="city">{w.location.split(",")[0]}</span>
                  <span className="val">{w.precipitation.toFixed(1)}mm</span>
                </CityRow>
              ))}
          </ScrollList>
        </>
      );
    }

    if (template === 2) {
      return (
        <div style={{ textAlign: "center", padding: "20px 0", color: "#94a3b8", fontSize: 12 }}>
          Satellite Cloud Mode<br />
          Cloud heatmap layer overlaid on map
        </div>
      );
    }

    if (template === 3) {
      return (
        <>
          <Row>
            <MiniCell label="Max Temp" value={Math.max(...forecast.map((d) => d.tempMax)).toString()} unit="°C" color="#ef4444" />
            <MiniCell label="Min Temp" value={Math.min(...forecast.map((d) => d.tempMin)).toString()} unit="°C" color="#3b82f6" />
            <MiniCell label="Rain Days" value={forecast.filter((d) => d.precipitation > 1).length.toString()} unit={`/ ${forecast.length}`} color="#06b6d4" />
          </Row>
          <ScrollList>
            <div style={{ fontWeight: 600, color: "#94a3b8", marginBottom: 4, fontSize: 10 }}>
              Date · High/Low · Precip
            </div>
            {forecast.slice(0, 7).map((d, i) => (
              <CityRow key={i}>
                <span className="city">
                  {i === 0 ? "Today" : days[new Date(d.date).getDay()]}
                  <span style={{ color: "#94a3b8", marginLeft: 4 }}>{d.date.slice(5)}</span>
                </span>
                <span className="val">
                  {d.tempMax}°/{d.tempMin}° · {d.precipitation > 0 ? `${d.precipitation}mm` : "-"}
                </span>
              </CityRow>
            ))}
          </ScrollList>
        </>
      );
    }

    if (template === 4) {
      const heatRisk = weather.filter((w) => w.temperature > 35).length;
      const strongWind = weather.filter((w) => w.windSpeed > 30).length;
      const lowVis = weather.filter((w) => w.visibility < 4000).length;
      return (
        <>
          <Row>
            <MiniCell label="Heat (>35°C)" value={heatRisk.toString()} unit="cities" color="#ef4444" />
            <MiniCell label="Wind (>30km/h)" value={strongWind.toString()} unit="cities" color="#f97316" />
            <MiniCell label="Low Visibility" value={lowVis.toString()} unit="cities" color="#8b5cf6" />
          </Row>
          <ScrollList>
            <div style={{ fontWeight: 600, color: "#94a3b8", marginBottom: 4, fontSize: 10 }}>
              City · Temp · Wind · Visibility
            </div>
            {weather
              .sort((a, b) => b.temperature - a.temperature)
              .slice(0, 10)
              .map((w, i) => (
                <CityRow key={i}>
                  <span className="city">{w.location.split(",")[0]}</span>
                  <span className="val">
                    {Math.round(w.temperature)}°C · {Math.round(w.windSpeed)}km · {(w.visibility / 1000).toFixed(1)}km
                  </span>
                </CityRow>
              ))}
          </ScrollList>
        </>
      );
    }

    return null;
  }

  return (
    <Wrapper>
      <Card>
        <Title>{label[0]}</Title>
        <Subtitle>{label[1]}</Subtitle>
        {renderBody()}
      </Card>
    </Wrapper>
  );
}
