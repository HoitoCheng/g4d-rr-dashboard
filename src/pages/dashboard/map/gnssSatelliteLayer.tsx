import { useEffect, useRef, useState } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import { useMapLayersStore } from "../stores/mapLayers";
import { useDisasterStore } from "../stores/disaster";
import { computeGnssStatus, type GnssStatus } from "@/services/gnssService";

const CONSTELLATION_COLORS: Record<string, string> = {
  Galileo: "#42A5F5",
  GPS: "#66BB6A",
  BeiDou: "#EF5350",
};

const CONSTELLATION_LABELS: Record<string, string> = {
  Galileo: "Galileo",
  GPS: "GPS",
  BeiDou: "BeiDou",
};

export default function GnssSatelliteLayer() {
  const map = useMap();
  const visible = useMapLayersStore((s) => s.bar);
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
        if (!cancelled) {
          setStatus(s);
          useDisasterStore.setState({ gnssStatus: s, gnssLocation: { lat: center.lat, lng: center.lng } });
        }
      } catch { /**/ }
    }
    fetch();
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

    // Africa bounds
    const inAfrica = (lat: number, lon: number) => lon >= -25 && lon <= 60 && lat >= -40 && lat <= 40;

    // ── Orbit tracks (非洲区域) ──
    const drawOrbitTrack = (inclination: number, planes: number, color: string, offsetLng: number) => {
      for (let p = 0; p < planes; p++) {
        const planeAngle = p * (360 / planes);
        const pts: [number, number][] = [];
        for (let lon = -180; lon <= 180; lon += 5) {
          const angleRad = ((lon + planeAngle * 0.3 + offsetLng) * Math.PI) / 180;
          const incRad = (inclination * Math.PI) / 180;
          const lat = Math.asin(Math.sin(angleRad) * Math.sin(incRad)) * (180 / Math.PI);
          if (!isNaN(lat) && inAfrica(lat, lon)) pts.push([lat, lon]);
        }
        if (pts.length > 2) {
          layer.addLayer(L.polyline(pts, {
            color, weight: 1, opacity: 0.3, dashArray: "4 8", interactive: false,
          }));
        }
      }
    };
    drawOrbitTrack(56, 3, CONSTELLATION_COLORS.Galileo, 0);
    drawOrbitTrack(55, 6, CONSTELLATION_COLORS.GPS, 30);
    drawOrbitTrack(55, 3, CONSTELLATION_COLORS.BeiDou, 60);

    // ── Satellite markers (非洲上空) ──
    status.satellites.filter((sat) => inAfrica(sat.latitude, sat.longitude)).forEach((sat) => {
      const color = CONSTELLATION_COLORS[sat.constellation] || "#888";
      const vis = sat.visible;

      if (vis) {
        layer.addLayer(L.circle([sat.latitude, sat.longitude], {
          radius: 2000000, color, fillColor: color,
          fillOpacity: 0.08, weight: 0.8, opacity: 0.3, interactive: false,
        }));
      }

      const m = L.circleMarker([sat.latitude, sat.longitude], {
        radius: vis ? 6 : 2.5, color: "#fff", fillColor: color,
        fillOpacity: vis ? 1 : 0.15, weight: vis ? 2.5 : 0.5, opacity: 1, interactive: true,
      });
      m.bindTooltip(
        `<b>${sat.name}</b><br/>Constellation: ${CONSTELLATION_LABELS[sat.constellation] || sat.constellation}<br/>` +
        `Elevation: ${sat.elevation}° | Azimuth: ${sat.azimuth}°<br/>Signal: ${sat.signalStrength} dBm<br/>` +
        `${vis ? "✅ Visible" : "❌ Not Visible"}`,
        { direction: "top", offset: L.point(0, -8) }
      );
      layer.addLayer(m);
    });

    layer.addTo(map);

    return () => {
      layer.remove();
    };
  }, [visible, status, map]);

  return null;
}
