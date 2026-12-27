import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";
import { useAfricaGeoStore } from "../stores/africaGeo";
import type { AfricaGeoEvent } from "@/services/africaGeoService";

const TYPE_STYLES: Record<string, { color: string; emoji: string }> = {
  Flood: { color: "#06B6D4", emoji: "🌊" },
  Wildfire: { color: "#F97316", emoji: "🔥" },
  Drought: { color: "#EAB308", emoji: "🏜️" },
  Storm: { color: "#8B5CF6", emoji: "🌀" },
  Displacement: { color: "#EC4899", emoji: "🚶" },
  FoodInsecurity: { color: "#F59E0B", emoji: "🍞" },
};

const SOURCE_TAGS: Record<string, string> = {
  HDX: "🇺🇳 HDX",
  AfricaGeoPortal: "🌍 Africa GeoPortal",
  ARC: "📊 ARC",
  WFP: "🍽️ WFP",
  OCHA: "🆘 OCHA",
};

function AfricaGeoMarker({ event }: { event: AfricaGeoEvent }) {
  const { t, i18n } = useTranslation();
  const record = "geoPopup.events." + event.id;
  const location = t(record + ".location", event.location);
  const region = t(record + ".region", [event.country, event.admin1].filter(Boolean).join(" · "));
  const population = (value: number) => i18n.language.startsWith("zh")
    ? t("geoPopup.people", { count: value.toLocaleString(i18n.language) })
    : Math.round(value / 1000) + "K";
  const style = TYPE_STYLES[event.type] || { color: "#94a3b8", emoji: "📍" };

  return (
    <>
      {event.affectedPopulation && event.affectedPopulation > 50000 && (
        <Circle
          center={[event.lat, event.lng]}
          radius={Math.min(event.affectedPopulation, 200000)}
          pathOptions={{
            color: style.color,
            fillColor: style.color,
            fillOpacity: 0.04,
            weight: 1,
            opacity: 0.15,
            dashArray: "4 6",
          }}
        />
      )}
      <Marker
        position={[event.lat, event.lng]}
        icon={L.divIcon({
          className: "",
          html: `
            <div style="position:relative;width:26px;height:26px">
              <div style="position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:${style.color}22;border:3px solid ${style.color};display:flex;align-items:center;justify-content:center;font-size:12px;">
                ${style.emoji}
              </div>
            </div>`,
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        })}
      >
        <Popup>
          <div style={{ fontFamily: "-apple-system,BlinkMacSystemFont,Inter,sans-serif", minWidth: 220 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2, flexWrap: "wrap" }}>
              <span style={{ fontSize: 16 }}>{style.emoji}</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: "#0F172A" }}>
                {t(["geoPopup." + event.type, "report.types." + event.type], event.type)}
              </span>
              <span style={{
                display: "inline-block",
                padding: "0 8px",
                borderRadius: 999,
                fontSize: 10,
                fontWeight: 600,
                color: "#fff",
                background: event.riskLevel === "High" ? "#EF4444" : event.riskLevel === "Medium" ? "#EAB308" : "#22C55E",
              }}>
                {t("geoPopup." + event.riskLevel, event.riskLevel)}
              </span>
            </div>
            <div style={{ fontSize: 11, color: "#64748B", marginBottom: 4 }}>
              {t("geoPopup.sources." + event.source, SOURCE_TAGS[event.source] || event.source)}
              {event.id.startsWith("af-mock-") && " · " + t("missionSummary.demoData")}
            </div>
            <div style={{ fontSize: 12, color: "#0F172A", marginBottom: 8 }}>
              {location}
            </div>

            {/* Africa-specific metadata */}
            <div style={{ fontSize: 11, color: "#526470", borderTop: "1px solid #E2E8F0", paddingTop: 6 }}>
              {region && region !== location && <div>📍 {region}</div>}
              {event.eventDate && <div>📅 {event.eventDate} · {t("disasterList.daysAgo", { days: event.daysAgo })}</div>}
              {event.affectedPopulation && (
                <div>👥 {t("geoPopup.affected", "Affected")} · <strong>{population(event.affectedPopulation)}</strong></div>
              )}
              {event.displacement && (
                <div>🚶 {t("geoPopup.displaced", "Displaced")} · <strong>{population(event.displacement)}</strong></div>
              )}
              {event.foodInsecurity !== undefined && (
                <div>
                  🍞 {t("geoPopup.phase", "IPC Phase")} · <strong style={{ color: event.foodInsecurity >= 4 ? "#EF4444" : "#EAB308" }}>
                    {event.foodInsecurity}/5
                  </strong>
                </div>
              )}
              {event.waterAccess !== undefined && (
                <div>💧 {t("geoPopup.water", "Safe water")} · <strong>{event.waterAccess}%</strong></div>
              )}
            </div>

            {event.description && (
              <div style={{ fontSize: 11, color: "#64748B", borderTop: "1px solid #E2E8F0", paddingTop: 6, marginTop: 6, lineHeight: 1.6 }}>
                {t(record + ".description", event.description)}
              </div>
            )}
          </div>
        </Popup>
      </Marker>
    </>
  );
}

export default function AfricaGeoMarkers() {
  const data = useAfricaGeoStore((s) => s.africaGeoData);
  const visible = useAfricaGeoStore((s) => s.showAfricaGeo);
  const fetchData = useAfricaGeoStore((s) => s.fetchAfricaGeoData);

  useEffect(() => {
    if (visible && data.length === 0) {
      fetchData();
    }
  }, [visible, data.length, fetchData]);

  if (!visible) return null;

  return (
    <>
      {data.map((e) => (
        <AfricaGeoMarker key={e.id} event={e} />
      ))}
    </>
  );
}
