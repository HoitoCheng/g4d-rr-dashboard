import { useEffect, useState, useRef } from "react";
import styled from "styled-components";
import {
  MapContainer,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useConfigStore } from "../stores";
import DisasterMarkers from "./disasterMarkers";
import DroneSimulation from "./droneSimulation";
import GnssSatelliteLayer from "./gnssSatelliteLayer";

// Fix Leaflet default icon paths
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const MapWrapper = styled.div`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
`;

const Legend = styled.div`
  position: absolute;
  bottom: 120px;
  right: 20px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(234, 88, 12, 0.3);
  border-radius: 6px;
  padding: 10px 14px;
  z-index: 1000;
  font-size: 12px;
  color: #5a4a42;
  backdrop-filter: blur(4px);
  pointer-events: auto;

  .legend-title {
    font-weight: 600;
    margin-bottom: 6px;
    color: #d35400;
    font-size: 13px;
  }

  .legend-bar {
    width: 120px;
    height: 14px;
    border-radius: 3px;
    margin-bottom: 4px;
  }

  .legend-labels {
    display: flex;
    justify-content: space-between;
    font-size: 10px;
    color: #888;
  }
`;

const LoadingOverlay = styled.div`
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(255, 255, 255, 0.9);
  padding: 12px 24px;
  border-radius: 8px;
  z-index: 1000;
  color: #d35400;
  font-weight: 600;
  font-size: 14px;
  pointer-events: none;
  border: 1px solid rgba(234, 88, 12, 0.2);
`;


interface CloudData {
  lat: number;
  lng: number;
  cloudCover: number;
  location: string;
}

const AFRICA_CITIES = [
  { lat: -1.2921, lng: 36.8219, location: "Nairobi, Kenya" },
  { lat: 6.5244, lng: 3.3792, location: "Lagos, Nigeria" },
  { lat: -26.2041, lng: 28.0473, location: "Johannesburg, SA" },
  { lat: 9.0820, lng: 8.6753, location: "Jos, Nigeria" },
  { lat: 15.5007, lng: 32.5599, location: "Khartoum, Sudan" },
  { lat: -3.3747, lng: 37.3475, location: "Moshi, Tanzania" },
  { lat: 5.6037, lng: -0.187, location: "Accra, Ghana" },
  { lat: 33.8886, lng: 9.5375, location: "Gafsa, Tunisia" },
  { lat: -12.2964, lng: 43.7647, location: "Moroni, Comoros" },
  { lat: -15.4167, lng: 28.2833, location: "Lusaka, Zambia" },
  { lat: 14.6937, lng: -17.4441, location: "Dakar, Senegal" },
  { lat: 3.848, lng: 11.5021, location: "Yaoundé, Cameroon" },
  { lat: 31.1316, lng: 29.9768, location: "Alexandria, Egypt" },
  { lat: -17.8252, lng: 31.0335, location: "Harare, Zimbabwe" },
  { lat: 4.0511, lng: 9.7679, location: "Douala, Cameroon" },
  { lat: -4.3224, lng: 15.3122, location: "Kinshasa, DRC" },
  { lat: 9.024, lng: 38.7469, location: "Addis Ababa, Ethiopia" },
  { lat: -6.1736, lng: 35.7417, location: "Dodoma, Tanzania" },
  { lat: 5.85, lng: -5.3, location: "Gagnoa, Ivory Coast" },
  { lat: 0.3476, lng: 32.5825, location: "Kampala, Uganda" },
];

const CLOUD_GRADIENT = [
  { stop: 0.0, color: [255, 143, 0] },     // 晴
  { stop: 0.2, color: [253, 216, 53] },    // 少云
  { stop: 0.4, color: [124, 179, 66] },    // 部分多云
  { stop: 0.6, color: [57, 73, 171] },     // 多云
  { stop: 0.8, color: [26, 35, 126] },     // 极多云
  { stop: 1.0, color: [13, 18, 80] },      // 阴沉
];

function lerpColor(
  colors: { stop: number; color: number[] }[],
  t: number
): [number, number, number] {
  for (let i = 0; i < colors.length - 1; i++) {
    if (t >= colors[i].stop && t <= colors[i + 1].stop) {
      const local = (t - colors[i].stop) / (colors[i + 1].stop - colors[i].stop);
      return [
        Math.round(colors[i].color[0] + (colors[i + 1].color[0] - colors[i].color[0]) * local),
        Math.round(colors[i].color[1] + (colors[i + 1].color[1] - colors[i].color[1]) * local),
        Math.round(colors[i].color[2] + (colors[i + 1].color[2] - colors[i].color[2]) * local),
      ];
    }
  }
  return colors[colors.length - 1].color as [number, number, number];
}

/** 在地图上绘制 Canvas 热力层 */
function HeatmapLayer({ data, visible }: { data: CloudData[]; visible: boolean }) {
  const map = useMap();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const layerRef = useRef<L.Layer | null>(null);

  useEffect(() => {
    if (!map || !visible || data.length === 0) return;

    const canvas = document.createElement("canvas");
    canvas.style.position = "absolute";
    canvas.style.top = "0";
    canvas.style.left = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "300";
    canvasRef.current = canvas;

    const container = map.getContainer();
    container.style.position = "relative";
    container.appendChild(canvas);
    draw();

    const overlay = {
      remove: () => {
        canvas.remove();
      },
    };
    layerRef.current = overlay as any;

    function draw() {
      const size = map.getSize();

      canvas.width = size.x;
      canvas.height = size.y;

      const ctx = canvas.getContext("2d")!;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 用径向渐变绘制每个数据点
      data.forEach((d) => {
        const pt = map.latLngToContainerPoint([d.lat, d.lng]);
        const t = d.cloudCover / 100;
        const [r, g, b] = lerpColor(CLOUD_GRADIENT, t);
        const radius = Math.max(30, 60 * (1 + t));

        const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, radius);
        grad.addColorStop(0, `rgba(${r},${g},${b},${0.65})`);
        grad.addColorStop(0.5, `rgba(${r},${g},${b},${0.35})`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(pt.x - radius, pt.y - radius, radius * 2, radius * 2);
      });
    }

    map.on("moveend zoomend", draw);

    return () => {
      map.off("moveend zoomend", draw);
      if (layerRef.current) {
        layerRef.current.remove();
        layerRef.current = null;
      }
    };
  }, [map, data, visible]);

  return null;
}

const GRADIENT_CSS = `
  linear-gradient(to right,
    rgb(255,143,0) 0%,
    rgb(253,216,53) 20%,
    rgb(124,179,66) 40%,
    rgb(57,73,171) 60%,
    rgb(26,35,126) 80%,
    rgb(13,18,80) 100%)
`;

export default function Map() {
  const [cloudData, setCloudData] = useState<CloudData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const cloudVisible = useConfigStore((s) => s.weatherTemplate === 2);

  useEffect(() => {
    let cancelled = false;

    async function fetchAllCloudData() {
      setLoading(true);
      setError(null);
      try {
        const results = await Promise.allSettled(
          AFRICA_CITIES.map((city) =>
            fetch(
              `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lng}&current=cloud_cover`
            )
              .then((res) => res.json())
              .then((json) => ({
                lat: city.lat,
                lng: city.lng,
                cloudCover: json.current?.cloud_cover ?? 0,
                location: city.location,
              }))
          )
        );

        if (cancelled) return;

        const data: CloudData[] = [];
        for (const r of results) {
          if (r.status === "fulfilled") data.push(r.value);
        }
        if (data.length === 0) {
          setError("无法获取云量数据");
        } else {
          setCloudData(data);
        }
      } catch {
        if (!cancelled) setError("网络请求失败");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchAllCloudData();
    const interval = setInterval(fetchAllCloudData, 5 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return (
    <MapWrapper>
      <MapContainer
        center={[5, 20]}
        zoom={3}
        zoomControl={false}
        style={{ width: "100%", height: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <HeatmapLayer data={cloudData} visible={cloudVisible} />
        <DisasterMarkers />
        <DroneSimulation />
        <GnssSatelliteLayer />
      </MapContainer>

      {loading && <LoadingOverlay>加载云量数据中...</LoadingOverlay>}
      {error && !loading && (
        <LoadingOverlay style={{ color: "#c0392b" }}>{error}</LoadingOverlay>
      )}


      {cloudVisible && !loading && cloudData.length > 0 && (
        <Legend>
          <div className="legend-title">云量热力图</div>
          <div
            className="legend-bar"
            style={{ background: GRADIENT_CSS }}
          />
          <div className="legend-labels">
            <span>晴 0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </Legend>
      )}
    </MapWrapper>
  );
}
