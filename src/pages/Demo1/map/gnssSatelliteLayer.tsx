import { useEffect, useRef, useState } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import { useConfigStore } from "../stores";
import { computeGnssStatus, type GnssStatus } from "@/services/gnssService";

const CONSTELLATION_COLORS: Record<string, string> = {
  Galileo: "#42A5F5",
  GPS: "#66BB6A",
  BeiDou: "#EF5350",
};

const CONSTELLATION_LABELS: Record<string, string> = {
  Galileo: "Galileo",
  GPS: "GPS",
  BeiDou: "北斗",
};

export default function GnssSatelliteLayer() {
  const map = useMap();
  const visible = useConfigStore((s) => s.bar);
  const [status, setStatus] = useState<GnssStatus | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!visible) return;
    const center = map.getCenter();
    let cancelled = false;
    async function fetch() {
      try {
        const s = await computeGnssStatus(center.lat, center.lng);
        if (!cancelled) setStatus(s);
      } catch { /**/ }
    }
    fetch();
    // Refresh every 30s (slow enough to avoid flicker, fast enough to show movement)
    intervalRef.current = window.setInterval(fetch, 30000);
    return () => {
      cancelled = true;
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [visible, map]);

  useEffect(() => {
    if (!visible || !status) {
      if (layerRef.current) {
        layerRef.current.remove();
        layerRef.current = null;
      }
      return;
    }

    if (layerRef.current) layerRef.current.remove();

    const layer = L.layerGroup();
    layerRef.current = layer;

    // ── Orbit tracks ──
    const drawOrbitTrack = (inclination: number, planes: number, color: string, offsetLng: number) => {
      for (let p = 0; p < planes; p++) {
        const planeAngle = p * (360 / planes);
        const pts: [number, number][] = [];
        for (let lon = -180; lon <= 180; lon += 5) {
          const angleRad = ((lon + planeAngle * 0.3 + offsetLng) * Math.PI) / 180;
          const incRad = (inclination * Math.PI) / 180;
          const lat = Math.asin(Math.sin(angleRad) * Math.sin(incRad)) * (180 / Math.PI);
          if (!isNaN(lat)) pts.push([lat, lon]);
        }
        if (pts.length > 2) {
          layer.addLayer(L.polyline(pts, {
            color, weight: 0.5, opacity: 0.12, dashArray: "4 8", interactive: false,
          }));
        }
      }
    };
    drawOrbitTrack(56, 3, CONSTELLATION_COLORS.Galileo, 0);
    drawOrbitTrack(55, 6, CONSTELLATION_COLORS.GPS, 30);
    drawOrbitTrack(55, 3, CONSTELLATION_COLORS.BeiDou, 60);

    // ── Satellite markers ──
    status.satellites.forEach((sat) => {
      const color = CONSTELLATION_COLORS[sat.constellation] || "#888";
      const vis = sat.visible;

      if (vis) {
        layer.addLayer(L.circle([sat.latitude, sat.longitude], {
          radius: 2000000, color, fillColor: color,
          fillOpacity: 0.02, weight: 0.5, opacity: 0.1, interactive: false,
        }));
      }

      const m = L.circleMarker([sat.latitude, sat.longitude], {
        radius: vis ? 5 : 2, color: "#fff", fillColor: color,
        fillOpacity: vis ? 1 : 0.12, weight: vis ? 2 : 0.5, opacity: 1, interactive: true,
      });
      m.bindTooltip(
        `<b>${sat.name}</b><br/>星座: ${CONSTELLATION_LABELS[sat.constellation] || sat.constellation}<br/>` +
        `仰角: ${sat.elevation}° | 方位: ${sat.azimuth}°<br/>信号: ${sat.signalStrength} dBm<br/>` +
        `${vis ? "✅ 可见" : "❌ 不可见"}`,
        { direction: "top", offset: L.point(0, -8) }
      );
      layer.addLayer(m);
    });

    // ── Legend ──
    const constelItems = Object.entries(CONSTELLATION_COLORS)
      .map(([name, color]) => {
        const cnt = status.satellites.filter((s) => s.constellation === name && s.visible).length;
        if (cnt === 0) return "";
        const tot = status.satellites.filter((s) => s.constellation === name).length;
        return `<div style="display:flex;align-items:center;gap:6px;margin-bottom:2px;">
          <span style="width:10px;height:10px;border-radius:50%;background:${color};display:inline-block;"></span>
          ${CONSTELLATION_LABELS[name]}: ${cnt}/${tot}
        </div>`;
      }).filter(Boolean).join("");

    const legend = new L.Control({ position: "topright" });
    legend.onAdd = () => {
      const div = L.DomUtil.create("div");
      div.innerHTML = `
        <div style="background:rgba(8,8,18,0.92);color:#fff;padding:10px 14px;border-radius:8px;font-size:11px;font-family:monospace;border:1px solid rgba(255,145,0,0.2);min-width:150px;backdrop-filter:blur(8px);">
          <div style="font-weight:700;margin-bottom:6px;color:#fdb961;font-size:13px;">🛰️ GNSS 卫星天顶图</div>
          ${constelItems}
          <div style="margin-top:4px;padding-top:4px;border-top:1px solid rgba(255,255,255,0.08);">
            可见: ${status.visibleCount}/${status.totalCount} | HDOP: ${status.hdop}
          </div>
        </div>`;
      return div;
    };
    legend.addTo(map);

    layer.addTo(map);

    return () => {
      layer.remove();
      legend.remove();
    };
  }, [visible, status, map]);

  return null;
}
