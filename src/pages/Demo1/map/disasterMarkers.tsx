import { useEffect, useRef } from "react";
import { Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import { useDisasterStore } from "../stores/disaster";
import type { DisasterEvent } from "@/services/eonetService";

const riskColors: Record<
  string,
  { dot: string; circle: string | null; radius: number }
> = {
  High: { dot: "#EF4444", circle: "#EF4444", radius: 50000 },
  Medium: { dot: "#EAB308", circle: "#EAB308", radius: 20000 },
  Low: { dot: "#22C55E", circle: null, radius: 0 },
};

const DRONE_HUBS = [
  { name: "Nairobi Hub", lat: -1.2921, lng: 36.8219, region: "East Africa", drones: 12 },
  { name: "Accra Hub", lat: 5.6037, lng: -0.187, region: "West Africa", drones: 8 },
  { name: "Johannesburg Hub", lat: -26.2041, lng: 28.0473, region: "Southern Africa", drones: 10 },
  { name: "Addis Ababa Hub", lat: 9.024, lng: 38.7469, region: "Horn of Africa", drones: 6 },
];

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function findNearestHub(lat: number, lng: number) {
  let best = DRONE_HUBS[0];
  let bestDist = Infinity;
  for (const hub of DRONE_HUBS) {
    const dist = haversineKm(lat, lng, hub.lat, hub.lng);
    if (dist < bestDist) {
      bestDist = dist;
      best = hub;
    }
  }
  return { hub: best, distance: bestDist };
}

function flightTime(distance: number) {
  const min = Math.round((distance / 60) * 60);
  if (min < 60) return `${min}min`;
  const h = Math.floor(min / 60);
  return h + "h" + (min % 60 > 0 ? (min % 60) + "m" : "");
}

function envColor(val: number) {
  return val >= 50 ? "#22C55E" : val >= 25 ? "#EAB308" : "#EF4444";
}

function DisasterMarker({ data }: { data: DisasterEvent }) {
  const c = riskColors[data.riskLevel] || riskColors.Low;
  const hasEnv = data.envIndex !== undefined;
  const { hub, distance } = findNearestHub(data.lat, data.lng);
  const markerRef = useRef<L.Marker>(null);
  const map = useMap();
  const selectedId = useDisasterStore((s) => s.selectedDisasterId);
  const autoNavigate = useDisasterStore((s) => s.autoNavigate);

  useEffect(() => {
    if (selectedId === data.id && autoNavigate) {
      map.flyTo([data.lat, data.lng], 6, { duration: 1 });
      if (window.innerWidth >= 900) {
        setTimeout(() => markerRef.current?.openPopup(), 600);
      }
      // 一次性导航：触发后自动关闭 autoNavigate
      useDisasterStore.getState().setAutoNavigate(false);
    }
  }, [selectedId, autoNavigate]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      {c.circle && (
        <Circle
          center={[data.lat, data.lng]}
          radius={c.radius}
          pathOptions={{
            color: c.circle,
            fillColor: c.circle,
            fillOpacity: 0.06,
            weight: 1,
            opacity: 0.15,
          }}
        />
      )}
      <Marker
        ref={markerRef}
        position={[data.lat, data.lng]}
        icon={L.divIcon({
          className: "",
          html: `
            <div style="position:relative;width:28px;height:28px">
              <div class="disaster-pulse-ripple" style="position:absolute;top:2px;left:2px;width:24px;height:24px;border-radius:50%;border:2px solid ${c.dot};animation:disaster-ripple-expand 3s ease-out infinite;opacity:0;z-index:1;"></div>
              <div style="position:absolute;top:8px;left:8px;width:12px;height:12px;border-radius:50%;background:${c.dot};box-shadow:0 0 8px ${c.dot}88;z-index:2;"></div>
            </div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        })}
      >
        <Popup>
          <div
            style={{
              fontFamily: "-apple-system,BlinkMacSystemFont,Inter,sans-serif",
              minWidth: 230,
            }}
          >
            <div
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: "#0F172A",
                marginBottom: 2,
                display: "flex",
                alignItems: "center",
                gap: 6,
                flexWrap: "wrap",
              }}
            >
              {data.type}
              <span
                style={{
                  display: "inline-block",
                  padding: "0 8px",
                  borderRadius: 999,
                  fontSize: 10,
                  fontWeight: 600,
                  color: "#fff",
                  background: c.dot,
                }}
              >
                {data.riskLevel}
              </span>
            </div>
            <div style={{ fontSize: 12, color: "#64748B", marginBottom: 6 }}>
              {data.location}
            </div>
            <div
              style={{
                fontSize: 11,
                color: "#94A3B8",
                borderTop: "1px solid #E2E8F0",
                paddingTop: 6,
              }}
            >
              <div>
                📍 {data.lat.toFixed(4)}, {data.lng.toFixed(4)}
              </div>
              {data.eventDate && (
                <div>
                  📅 {data.eventDate}
                  {data.daysAgo !== undefined && ` (${data.daysAgo}d ago)`}
                </div>
              )}
              {data.source && <div>📡 {data.source}</div>}
            </div>

            {/* Drone response info */}
            <div
              style={{
                borderTop: "1px solid #E2E8F0",
                paddingTop: 6,
                marginTop: 6,
              }}
            >
              <div
                style={{
                  fontSize: 9,
                  fontWeight: 600,
                  color: "#64748B",
                  marginBottom: 3,
                }}
              >
                Response Deployment
              </div>
              <div style={{ fontSize: 10 }}>
                <span style={{ color: "#94A3B8" }}>{hub.name}</span>
                <span style={{ color: "#94A3B8" }}> · {distance}km</span>
                <span style={{ color: "#94A3B8" }}> · </span>
                <span style={{ fontWeight: 600, color: "#0F172A" }}>
                  deploy {flightTime(distance)}
                </span>
              </div>
            </div>

            {/* Environmental metrics */}
            {hasEnv && (
              <div
                style={{
                  borderTop: "1px solid #E2E8F0",
                  paddingTop: 6,
                  marginTop: 6,
                }}
              >
                <div
                  style={{
                    fontSize: 9,
                    fontWeight: 600,
                    color: "#64748B",
                    marginBottom: 4,
                  }}
                >
                  Environmental Metrics
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "2px 12px",
                    fontSize: 10,
                  }}
                >
                  <span style={{ color: "#94A3B8" }}>Health Index</span>
                  <span
                    style={{ fontWeight: 600, color: envColor(data.envIndex!) }}
                  >
                    {data.envIndex}/100
                  </span>
                  <span style={{ color: "#94A3B8" }}>NDVI</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: envColor((data.ndvi || 0) * 100),
                    }}
                  >
                    {(data.ndvi || 0).toFixed(2)}
                  </span>
                  <span style={{ color: "#94A3B8" }}>Soil Moisture</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: envColor(data.soilMoisture || 0),
                    }}
                  >
                    {data.soilMoisture}%
                  </span>
                  <span style={{ color: "#94A3B8" }}>Water Stress</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: envColor(100 - (data.waterStress || 0)),
                    }}
                  >
                    {data.waterStress}%
                  </span>
                  <span style={{ color: "#94A3B8" }}>Land Degr.</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color:
                        data.landDegradation === "Critical"
                          ? "#EF4444"
                          : data.landDegradation === "Severe"
                            ? "#F97316"
                            : "#EAB308",
                    }}
                  >
                    {data.landDegradation}
                  </span>
                </div>
              </div>
            )}
          </div>
        </Popup>
      </Marker>
    </>
  );
}

export default function DisasterMarkers() {
  const events = useDisasterStore((s) => s.events);

  return (
    <>
      {events.map((d) => (
        <DisasterMarker key={d.id} data={d} />
      ))}
    </>
  );
}
