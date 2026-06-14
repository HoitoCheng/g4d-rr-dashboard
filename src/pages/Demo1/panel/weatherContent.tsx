import { useEffect, useState } from "react";
import { useConfigStore } from "../stores";
import {
  fetchAllWeather,
  fetchDailyForecast,
  type WeatherPoint,
  type DailyForecast,
} from "@/services/weatherService";
import { FloatEmoji, BounceEmoji, PulseEmoji, FlickerEmoji } from "./emojiAnimations";

const degToCompass = (d: number) => {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(d / 45) % 8];
};

function Cell({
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
    <div
      style={{
        background: "rgba(255,255,255,0.5)",
        borderRadius: 6,
        padding: "6px 10px",
        textAlign: "center",
        flex: 1,
      }}
    >
      <div style={{ fontSize: 9, color: "#94a3b8", marginBottom: 2 }}>
        {label}
      </div>
      <div style={{ fontSize: 15, fontWeight: 700, color: color || "#ea580c" }}>
        {value}
        {unit && (
          <span style={{ fontSize: 9, color: "#94a3b8", marginLeft: 1 }}>
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}

const rowStyle: React.CSSProperties = {
  display: "flex",
  gap: 6,
  flexWrap: "wrap",
  marginBottom: 6,
};

const scrollStyle: React.CSSProperties = {
  flex: 1,
  overflowY: "auto",
  fontSize: 12,
  color: "#5a4a42",
};

const colStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 4,
  height: "100%",
};

function CityRow({
  w,
  right,
}: {
  w: WeatherPoint;
  right: React.ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "2px 0",
        borderBottom: "1px solid rgba(0,0,0,0.04)",
        fontSize: 12,
      }}
    >
      <span style={{ color: "#5a4a42" }}>{w.location.split(",")[0]}</span>
      <span>{right}</span>
    </div>
  );
}

export default function WeatherContent({
  cardIndex = 0,
}: {
  cardIndex?: number;
}) {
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

  // ── Template 0: Current Conditions ──
  if (template === 0) {
    if (cardIndex === 0)
      return (
        <div style={colStyle}>
          <div style={rowStyle}>
            <Cell label="Avg Temperature" value={avgT.toFixed(1)} unit="°C" />
            <Cell label="Feels Like" value={(avgT - 2).toFixed(1)} unit="°C" color="#f97316" />
            <Cell label="Max Today" value={(avgT + 4).toFixed(1)} unit="°C" color="#ef4444" />
          </div>
          <div style={scrollStyle}>
            {weather.slice(0, 8).map((w, i) => (
              <CityRow key={i} w={w} right={<span>{Math.round(w.temperature)}°C</span>} />
            ))}
          </div>
        </div>
      );
    if (cardIndex === 1)
      return (
        <div style={colStyle}>
          <div style={rowStyle}>
            <Cell label="Avg Humidity" value={avgH.toFixed(0)} unit="%" color="#3b82f6" />
            <Cell label="Dew Point" value={(avgT - (100 - avgH) / 5).toFixed(1)} unit="°C" color="#06b6d4" />
            <Cell label="Comfort" value={avgH > 70 ? "Humid" : avgH > 40 ? "OK" : "Dry"} color="#10b981" />
          </div>
          <div style={scrollStyle}>
            {weather.slice(0, 8).map((w, i) => (
              <CityRow key={i} w={w} right={<span>{w.humidity}%</span>} />
            ))}
          </div>
        </div>
      );
    if (cardIndex === 2)
      return (
        <div style={colStyle}>
          <div style={rowStyle}>
            <Cell label="Avg Wind" value={avgW.toFixed(1)} unit="km/h" color="#10b981" />
            <Cell label="Gust" value={(avgW * 1.5).toFixed(1)} unit="km/h" color="#f97316" />
            <Cell label="Direction" value={degToCompass(180)} unit="" color="#8b5cf6" />
          </div>
          <div style={scrollStyle}>
            {weather.slice(0, 8).map((w, i) => (
              <CityRow key={i} w={w} right={<span>{Math.round(w.windSpeed)} km/h {degToCompass(w.windDirection)}</span>} />
            ))}
          </div>
        </div>
      );
    if (cardIndex === 3)
      return (
        <div style={colStyle}>
          <div style={rowStyle}>
            <Cell label="Avg Pressure" value={avgP.toFixed(0)} unit="hPa" color="#8b5cf6" />
            <Cell label="Trend" value="Stable" color="#10b981" />
            <Cell label="Visibility" value={(avgV / 1000).toFixed(1)} unit="km" color="#06b6d4" />
          </div>
          <div style={scrollStyle}>
            {weather.slice(0, 8).map((w, i) => (
              <CityRow key={i} w={w} right={<span>{w.pressure} hPa</span>} />
            ))}
          </div>
        </div>
      );
    if (cardIndex === 4)
      return (
        <div style={scrollStyle}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", marginBottom: 4 }}>City · Temp · Humidity · Wind</div>
          {weather.slice(0, 12).map((w, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "2px 0", borderBottom: "1px solid rgba(0,0,0,0.04)", fontSize: 12 }}>
              <span>{w.location.split(",")[0]}</span>
              <span>{Math.round(w.temperature)}°C · {w.humidity}% · {Math.round(w.windSpeed)}km/h</span>
            </div>
          ))}
        </div>
      );
    if (cardIndex === 5)
      return (
        <div style={scrollStyle}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", marginBottom: 4 }}>City · Cloud · Visibility · Pressure</div>
          {weather.slice(0, 12).map((w, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "2px 0", borderBottom: "1px solid rgba(0,0,0,0.04)", fontSize: 12 }}>
              <span>{w.location.split(",")[0]}</span>
              <span>{w.cloudCover}% · {(w.visibility / 1000).toFixed(1)}km · {w.pressure}hPa</span>
            </div>
          ))}
        </div>
      );
  }

  // ── Template 1: Precipitation Radar ──
  if (template === 1) {
    const maxP = Math.max(0.1, ...weather.map((w) => w.precipitation));
    if (cardIndex === 0)
      return (
        <div style={colStyle}>
          <div style={rowStyle}>
            <Cell label="Total Rainfall" value={sumP.toFixed(1)} unit="mm" color="#3b82f6" />
            <Cell label="Avg Rate" value={(sumP / Math.max(1, weather.length)).toFixed(1)} unit="mm" color="#06b6d4" />
            <Cell label="Wettest" value={maxP.toFixed(1)} unit="mm" color="#2563eb" />
          </div>
          <div style={scrollStyle}>
            {weather
              .sort((a, b) => b.precipitation - a.precipitation)
              .slice(0, 10)
              .map((w, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "2px 0", borderBottom: "1px solid rgba(0,0,0,0.04)", fontSize: 12 }}>
                  <span>{w.location.split(",")[0]}</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <div style={{ width: Math.max(3, (w.precipitation / maxP) * 30), height: 6, background: "#3b82f6", borderRadius: 3 }} />
                    {w.precipitation.toFixed(1)}mm
                  </span>
                </div>
              ))}
          </div>
        </div>
      );
    if (cardIndex === 1)
      return (
        <div style={colStyle}>
          <div style={rowStyle}>
            <Cell label="Rainy Cities" value={weather.filter((w) => w.precipitation > 0.5).length.toString()} unit={`/ ${weather.length}`} color="#06b6d4" />
            <Cell label="Dry Cities" value={weather.filter((w) => w.precipitation < 0.1).length.toString()} unit={`/ ${weather.length}`} color="#f97316" />
            <Cell label="Light Rain" value={weather.filter((w) => w.precipitation > 0.1 && w.precipitation < 2).length.toString()} unit="cities" color="#eab308" />
          </div>
          <div style={{ fontSize: 12, color: "#5a4a42", marginTop: 6 }}>
            {weather.filter((w) => w.precipitation > 0.5).length > 0
              ? `Active rainfall in ${weather.filter((w) => w.precipitation > 0.5).length} locations`
              : "No significant rainfall currently detected"}
          </div>
        </div>
      );
    if (cardIndex === 2)
      return (
        <div style={scrollStyle}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", marginBottom: 4 }}>24h Precipitation by City</div>
          {weather
            .sort((a, b) => b.precipitation - a.precipitation)
            .map((w, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "2px 0", borderBottom: "1px solid rgba(0,0,0,0.04)", fontSize: 12 }}>
                <span>{w.location.split(",")[0]}</span>
                <span style={{ fontWeight: 600, color: w.precipitation > 2 ? "#3b82f6" : w.precipitation > 0.1 ? "#eab308" : "#94a3b8" }}>
                  {w.precipitation.toFixed(1)}mm
                </span>
              </div>
            ))}
        </div>
      );
    if (cardIndex === 3)
      return (
        <div style={scrollStyle}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", marginBottom: 4 }}>Humidity Levels</div>
          {weather
            .sort((a, b) => b.humidity - a.humidity)
            .map((w, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "2px 0", borderBottom: "1px solid rgba(0,0,0,0.04)", fontSize: 12 }}>
                <span>{w.location.split(",")[0]}</span>
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <div style={{ width: Math.max(3, (w.humidity / 100) * 30), height: 6, background: "#06b6d4", borderRadius: 3 }} />
                  {w.humidity}%
                </span>
              </div>
            ))}
        </div>
      );
    if (cardIndex === 4)
      return (
        <div style={scrollStyle}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", marginBottom: 4 }}>Cloud Cover vs Precipitation</div>
          {weather
            .sort((a, b) => b.cloudCover - a.cloudCover)
            .map((w, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "2px 0", borderBottom: "1px solid rgba(0,0,0,0.04)", fontSize: 12 }}>
                <span>{w.location.split(",")[0]}</span>
                <span><FloatEmoji>☁️</FloatEmoji> {w.cloudCover}% · <BounceEmoji>💧</BounceEmoji> {w.precipitation.toFixed(1)}mm</span>
              </div>
            ))}
        </div>
      );
    if (cardIndex === 5)
      return (
        <div style={{ ...scrollStyle, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
          <div style={{ fontSize: 36, fontWeight: 700, color: "#3b82f6" }}>{sumP.toFixed(1)}</div>
          <div style={{ fontSize: 11, color: "#94a3b8" }}>Total Precipitation (mm)</div>
          <div style={{ fontSize: 12, color: "#5a4a42", marginTop: 8, textAlign: "center" }}>
            Across {weather.length} African cities<br />
            Wettest: {weather.sort((a, b) => b.precipitation - a.precipitation)[0]?.location.split(",")[0] || "-"}
          </div>
        </div>
      );
  }

  // ── Template 3: Long-term Forecast ──
  if (template === 3) {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    if (cardIndex === 0)
      return (
        <div style={scrollStyle}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", marginBottom: 4 }}>Day · High/Low · Rain</div>
          {forecast.slice(0, 7).map((d, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 0", borderBottom: "1px solid rgba(0,0,0,0.04)", fontSize: 12 }}>
              <span style={{ width: 36, fontWeight: 600, color: i === 0 ? "#ea580c" : "#5a4a42" }}>{i === 0 ? "Today" : days[new Date(d.date).getDay()]}</span>
              <span style={{ color: "#94a3b8", flex: 1 }}>{d.date.slice(5)}</span>
              <span style={{ color: "#ef4444", fontWeight: 600 }}>{d.tempMax}°</span>
              <div style={{ flex: 1, height: 4, background: "rgba(0,0,0,0.06)", borderRadius: 2, position: "relative" }}>
                <div style={{ position: "absolute", left: `${((d.tempMin - 15) / 25) * 100}%`, right: `${100 - ((d.tempMax - 15) / 25) * 100}%`, top: 0, height: 4, background: "linear-gradient(90deg,#3b82f6,#ef4444)", borderRadius: 2 }} />
              </div>
              <span style={{ color: "#3b82f6", fontWeight: 600 }}>{d.tempMin}°</span>
              <span style={{ color: "#06b6d4", minWidth: 32, textAlign: "right" }}>{d.precipitation > 0 ? `${d.precipitation}mm` : "-"}</span>
            </div>
          ))}
        </div>
      );
    if (cardIndex === 1)
      return (
        <div style={colStyle}>
          <div style={rowStyle}>
            <Cell label="Max Temp" value={Math.max(...forecast.map((d) => d.tempMax)).toString()} unit="°C" color="#ef4444" />
            <Cell label="Min Temp" value={Math.min(...forecast.map((d) => d.tempMin)).toString()} unit="°C" color="#3b82f6" />
            <Cell label="Avg High" value={(forecast.reduce((s, d) => s + d.tempMax, 0) / forecast.length).toFixed(1)} unit="°C" color="#f97316" />
          </div>
          <div style={rowStyle}>
            <Cell label="Total Rain" value={forecast.reduce((s, d) => s + d.precipitation, 0).toFixed(1)} unit="mm" color="#06b6d4" />
            <Cell label="Avg Wind" value={(forecast.reduce((s, d) => s + d.windSpeed, 0) / forecast.length).toFixed(1)} unit="km/h" color="#10b981" />
            <Cell label="Rainy Days" value={forecast.filter((d) => d.precipitation > 1).length.toString()} unit={`/ ${forecast.length}`} color="#2563eb" />
          </div>
        </div>
      );
    if (cardIndex === 2)
      return (
        <div style={scrollStyle}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", marginBottom: 4 }}>High Temperature Trend</div>
          {forecast.map((d, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "2px 0", fontSize: 12 }}>
              <span style={{ width: 32, color: "#94a3b8" }}>D+{i + 1}</span>
              <div style={{ flex: 1, height: 8, background: "rgba(0,0,0,0.04)", borderRadius: 4, position: "relative" }}>
                <div style={{ height: "100%", width: `${((d.tempMax - 15) / 25) * 100}%`, background: d.tempMax > 32 ? "#ef4444" : d.tempMax > 28 ? "#f97316" : "#eab308", borderRadius: 4 }} />
              </div>
              <span style={{ fontWeight: 600, width: 24, textAlign: "right" }}>{d.tempMax}°</span>
            </div>
          ))}
        </div>
      );
    if (cardIndex === 3)
      return (
        <div style={scrollStyle}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", marginBottom: 4 }}>Precipitation Forecast</div>
          {forecast.map((d, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "2px 0", fontSize: 12 }}>
              <span style={{ width: 32, color: "#94a3b8" }}>D+{i + 1}</span>
              <div style={{ flex: 1, height: 8, background: "rgba(0,0,0,0.04)", borderRadius: 4, position: "relative" }}>
                <div style={{ height: "100%", width: `${Math.min(100, (d.precipitation / 20) * 100)}%`, background: "#3b82f6", borderRadius: 4 }} />
              </div>
              <span style={{ fontWeight: 600, width: 36, textAlign: "right", color: d.precipitation > 5 ? "#3b82f6" : "#94a3b8" }}>{d.precipitation.toFixed(1)}mm</span>
            </div>
          ))}
        </div>
      );
    if (cardIndex === 4)
      return (
        <div style={scrollStyle}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", marginBottom: 4 }}>Wind Speed Forecast</div>
          {forecast.map((d, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "2px 0", fontSize: 12 }}>
              <span style={{ width: 32, color: "#94a3b8" }}>D+{i + 1}</span>
              <div style={{ flex: 1, height: 8, background: "rgba(0,0,0,0.04)", borderRadius: 4, position: "relative" }}>
                <div style={{ height: "100%", width: `${(d.windSpeed / 50) * 100}%`, background: d.windSpeed > 30 ? "#ef4444" : "#10b981", borderRadius: 4 }} />
              </div>
              <span style={{ fontWeight: 600, width: 32, textAlign: "right" }}>{d.windSpeed}km</span>
            </div>
          ))}
        </div>
      );
    if (cardIndex === 5)
      return (
        <div style={{ ...scrollStyle, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
          <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 4 }}>10-Day Summary</div>
          <div style={{ fontSize: 11, color: "#5a4a42", textAlign: "center" }}>
            Avg High: {(forecast.reduce((s, d) => s + d.tempMax, 0) / forecast.length).toFixed(1)}°C<br />
            Avg Low: {(forecast.reduce((s, d) => s + d.tempMin, 0) / forecast.length).toFixed(1)}°C<br />
            Total Rain: {forecast.reduce((s, d) => s + d.precipitation, 0).toFixed(1)}mm<br />
            Windy Days: {forecast.filter((d) => d.windSpeed > 25).length}/{forecast.length}
          </div>
        </div>
      );
  }

  // ── Template 4: Special Weather ──
  if (template === 4) {
    const highUV = weather.filter((w) => w.cloudCover < 25).length;
    const lowVis = weather.filter((w) => w.visibility < 4000).length;
    const strongWind = weather.filter((w) => w.windSpeed > 30).length;
    const heatRisk = weather.filter((w) => w.temperature > 35).length;
    if (cardIndex === 0)
      return (
        <div style={colStyle}>
          <div style={rowStyle}>
            <Cell label="Heat Risk (>35°C)" value={heatRisk.toString()} unit="cities" color="#ef4444" />
            <Cell label="High UV Risk" value={highUV.toString()} unit="cities" color="#f97316" />
            <Cell label="Low Visibility" value={lowVis.toString()} unit="cities" color="#8b5cf6" />
          </div>
          <div style={rowStyle}>
            <Cell label="Strong Wind" value={strongWind.toString()} unit="cities" color="#ef4444" />
          </div>
        </div>
      );
    if (cardIndex === 1)
      return (
        <div style={scrollStyle}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", marginBottom: 4 }}>Temperature Extremes</div>
          {weather
            .sort((a, b) => b.temperature - a.temperature)
            .map((w, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "2px 0", borderBottom: "1px solid rgba(0,0,0,0.04)", fontSize: 12 }}>
                <span>{w.location.split(",")[0]}</span>
                <span style={{ fontWeight: 600, color: w.temperature > 35 ? "#ef4444" : w.temperature > 30 ? "#f97316" : "#5a4a42" }}>
                  {Math.round(w.temperature)}°C
                </span>
              </div>
            ))}
        </div>
      );
    if (cardIndex === 2)
      return (
        <div style={scrollStyle}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", marginBottom: 4 }}>Wind & Visibility Warnings</div>
          {weather
            .sort((a, b) => b.windSpeed - a.windSpeed)
            .map((w, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "2px 0", borderBottom: "1px solid rgba(0,0,0,0.04)", fontSize: 12 }}>
                <span>{w.location.split(",")[0]}</span>
                <span style={{ color: w.windSpeed > 30 ? "#ef4444" : w.visibility < 4000 ? "#8b5cf6" : "#5a4a42" }}>
                  {Math.round(w.windSpeed)}km/h · {(w.visibility / 1000).toFixed(1)}km
                </span>
              </div>
            ))}
        </div>
      );
    if (cardIndex === 3)
      return (
        <div style={colStyle}>
          <div style={rowStyle}>
            <Cell label="Avg Visibility" value={(avgV / 1000).toFixed(1)} unit="km" color="#10b981" />
            <Cell label="Avg Cloud" value={avgC.toFixed(0)} unit="%" color="#64748b" />
            <Cell label="UV Exposure" value={avgC < 40 ? "High" : avgC < 70 ? "Moderate" : "Low"} color={avgC < 40 ? "#ef4444" : "#eab308"} />
          </div>
          <div style={scrollStyle}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", marginBottom: 4 }}>Visibility by City</div>
            {weather.slice(0, 8).map((w, i) => (
              <CityRow key={i} w={w} right={<span>{(w.visibility / 1000).toFixed(1)}km</span>} />
            ))}
          </div>
        </div>
      );
    if (cardIndex === 4)
      return (
        <div style={scrollStyle}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", marginBottom: 4 }}>City · Temp · Wind · Vis · Cloud</div>
          {weather.map((w, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "2px 0", borderBottom: "1px solid rgba(0,0,0,0.04)", fontSize: 12 }}>
              <span>{w.location.split(",")[0]}</span>
              <span>
                {Math.round(w.temperature)}°C · {Math.round(w.windSpeed)}km · {(w.visibility / 1000).toFixed(1)}km · {w.cloudCover}%
              </span>
            </div>
          ))}
        </div>
      );
    if (cardIndex === 5)
      return (
        <div style={{ ...scrollStyle, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
          <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 4 }}>Alerts Summary</div>
          <div style={{ fontSize: 11, color: "#5a4a42", textAlign: "center" }}>
            {heatRisk > 0 ? <><FlickerEmoji>🔴</FlickerEmoji> Heat alert: {heatRisk} cities &gt;35°C</> : <><PulseEmoji>✅</PulseEmoji> No extreme heat</>}{"\n"}
            {strongWind > 0 ? <><FlickerEmoji>🟡</FlickerEmoji> Wind alert: {strongWind} cities</> : <><PulseEmoji>✅</PulseEmoji> No strong wind</>}{"\n"}
            {lowVis > 0 ? <><FlickerEmoji>🟠</FlickerEmoji> Low visibility: {lowVis} cities</> : <><PulseEmoji>✅</PulseEmoji> Normal visibility</>}
          </div>
        </div>
      );
  }

  return (
    <div
      style={{
        ...scrollStyle,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#94a3b8",
        fontSize: 11,
      }}
    >
      Select a weather template
    </div>
  );
}
