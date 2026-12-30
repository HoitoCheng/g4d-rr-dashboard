import { useTranslation } from "react-i18next";
import DisasterIcon from "../components/DisasterIcon";
import { createPortal } from "react-dom";
import { useEffect, useMemo } from "react";
import { Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";
import { useAfricaGeoStore } from "../stores/africaGeo";
import type { AfricaGeoEvent } from "@/services/africaGeoService";

const TYPE_STYLES: Record<string, { color: string }> = {
  Flood: { color: "#06B6D4" },
  Wildfire: { color: "#F97316" },
  Drought: { color: "#EAB308" },
  Storm: { color: "#8B5CF6" },
  Displacement: { color: "#EC4899" },
  FoodInsecurity: { color: "#F59E0B" },
};

function AfricaGeoMarker({ event }: { event: AfricaGeoEvent }) {
  const { t, i18n } = useTranslation();
  const record = "geoPopup.events." + event.id;
  const location = t(record + ".location", event.location);
  const region = t(record + ".region", [event.country, event.admin1].filter(Boolean).join(" · "));
  const population = (value: number) => i18n.language.startsWith("zh")
    ? t("geoPopup.people", { count: value.toLocaleString(i18n.language) })
    : Math.round(value / 1000) + "K";
  const style = TYPE_STYLES[event.type] || { color: "#94a3b8" };

  const marker = useMemo(() => {
    const node = document.createElement("div");
    node.style.cssText = "display:grid;place-items:center;box-sizing:border-box;width:28px;height:28px;border:2px solid;border-radius:50%;background:white";
    node.style.borderColor = style.color;
    const icon = L.divIcon({ className: "", html: node, iconSize: [28,28], iconAnchor: [14,14] });
    return { node, icon };
  }, [style.color]);

  return (
    <>
      {createPortal(<DisasterIcon type={event.type} size={16}/>, marker.node)}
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
        icon={marker.icon}
      >
        <Popup>
          <div style={{ fontFamily: "-apple-system,BlinkMacSystemFont,Inter,sans-serif", minWidth: 220 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2, flexWrap: "wrap" }}>
              <DisasterIcon type={event.type}/>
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
              {t("geoPopup.sources." + event.source, event.source === "AfricaGeoPortal" ? "Africa GeoPortal" : event.source)}
              {event.id.startsWith("af-mock-") && " · " + t("missionSummary.demoData")}
            </div>
            <div style={{ fontSize: 12, color: "#0F172A", marginBottom: 8 }}>
              {location}
            </div>

            {/* Africa-specific metadata */}
            <div style={{ fontSize: 12, lineHeight: 1.65, color: "#526470", borderTop: "1px solid #E2E8F0", paddingTop: 6 }}>
              {region && region !== location && <div>{region}</div>}
              {event.eventDate && <div>{event.eventDate} · {t("disasterList.daysAgo", { days: event.daysAgo })}</div>}
              {event.affectedPopulation && (
                <div>{t("geoPopup.affected", "Affected")} · <strong>{population(event.affectedPopulation)}</strong></div>
              )}
              {event.displacement && (
                <div>{t("geoPopup.displaced", "Displaced")} · <strong>{population(event.displacement)}</strong></div>
              )}
              {event.foodInsecurity !== undefined && (
                <div>
                  {t("geoPopup.phase", "IPC Phase")} · <strong style={{ color: event.foodInsecurity >= 4 ? "#EF4444" : "#EAB308" }}>
                    {event.foodInsecurity}/5
                  </strong>
                </div>
              )}
              {event.waterAccess !== undefined && (
                <div>{t("geoPopup.water", "Safe water")} · <strong>{event.waterAccess}%</strong></div>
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
