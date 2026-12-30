import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import { useDroneStore } from "../stores/drone";
import { useDisasterStore } from "../stores/disaster";
import { planMission } from "@/services/pathPlanningService";
import { aircraft, base, confirmed, delivery, destination, sweep } from "./flightIcons";

function flightPath(start: L.LatLng, end: L.LatLng) {
  const local = start.distanceTo(end) < 100;
  const longitudeScale = Math.cos(start.lat * Math.PI / 180);
  const path = Array.from({ length: 121 }, (_, i) => {
    const t = i / 120;
    // A local survey circuit when the launch site and incident share a city centre.
    const arc = local ? 0 : Math.sin(t * Math.PI) * 0.085;
    const north = local ? 160 * Math.sin(t * 2 * Math.PI) / 111320
      : arc * (end.lng - start.lng) * longitudeScale;
    const east = local ? 160 * (1 - Math.cos(t * 2 * Math.PI)) / 111320
      : -arc * (end.lat - start.lat);
    return L.latLng(start.lat + (end.lat - start.lat) * t + north,
      start.lng + (end.lng - start.lng) * t + east / longitudeScale);
  });
  return { path, local, longitudeScale };
}

const durations: Record<string, number> = { takeoff: 6500, rescue: 4000, drop: 3000, upload: 2400 };

export default function DroneSimulation() {
  const map = useMap();
  const drone = useDroneStore(s => s.drone);
  const action = useDroneStore(s => s.droneAction);

  useEffect(() => {
    if (!drone || !action) return;
    const [phase, mode] = action.split("-");
    const { events, selectedDisasterId, gnssStatus } = useDisasterStore.getState();
    const target = useDroneStore.getState().missionTarget
      ?? events.find(e => e.id === selectedDisasterId)
      ?? events.find(e => e.riskLevel === "High") ?? events[0];
    if (!target) return;

    const plan = planMission(target);
    const start = L.latLng(plan.sortieLaunch.lat, plan.sortieLaunch.lng);
    const end = L.latLng(target.lat, target.lng);
    const { path, local, longitudeScale } = flightPath(start, end);
    const layers = L.layerGroup().addTo(map);
    const marker = (point: L.LatLng, icon: L.DivIcon, zIndexOffset: number) =>
      L.marker(point, { icon, zIndexOffset, interactive: false, keyboard: false }).addTo(layers);
    const flying = phase === "preview" || phase === "takeoff";
    const frameMap = () => {
      const { x: w, y: h } = map.getSize();
      const phone = w <= 650;
      const left = phone ? 28 : Math.min(w * .55, 456);
      const right = w > 1100 ? w / 4 + 36 : 28;
      const rtl = document.querySelector("header")?.matches(":dir(rtl)");
      const top = Math.min(184, h * .24);
      const bottom = phone ? Math.max(104, (h - 160) * .54 + 110) : 124;
      const bounds = flying ? L.latLngBounds(path) : L.latLngBounds([end]);
      map.fitBounds(bounds, {
        paddingTopLeft: [rtl ? right : left, top],
        paddingBottomRight: [rtl ? left : right, Math.min(bottom, h - top - 56)],
        maxZoom: local ? 16 : flying ? 15 : 12,
        animate: false,
      });
    };
    frameMap();
    map.on("resize", frameMap);
    const line = { interactive:false, smoothFactor:0.3 };
    L.polyline(path, { ...line, weight:6, color:"#fff", opacity:.9 }).addTo(layers);
    L.polyline(path, { ...line, weight:3, color:"#b74309", dashArray:"7 7" }).addTo(layers);
    const trail = L.polyline(flying ? [] : path, { ...line, weight:3, color:"#00756b" }).addTo(layers);
    if (!local) marker(start, base, 1500);
    marker(end, destination, 1600);
    const vehicle = marker(flying ? start : end, aircraft, 2400);
    const body = vehicle.getElement()!;
    const radar = phase === "rescue" ? marker(end, sweep, 1200) : null;
    const parcel = phase === "drop" ? marker(end, delivery, 2500) : null;
    const duration = durations[phase] * (mode === "quick" ? .48 : 1);
    const started = performance.now();
    let frameId = 0;
    let lastUpdate = -Infinity;
    const bearing = (i: number) => {
      const a = path[i], b = path[i+1];
      return (Math.round(Math.atan2((b.lng-a.lng)*longitudeScale, b.lat-a.lat)*180/Math.PI)+360)%360;
    };
    body.style.setProperty("--bearing", bearing(flying ? 0 : path.length-2) + "deg");
    function hover(amount: number) {
      body.style.setProperty("--lift", -52 * amount + "px");
      body.style.setProperty("--drift", -60 * amount + "px");
    }
    if (!flying) hover(1);
    if (phase === "preview") body.classList.add("idle");

    function animate(now: number) {
      const t = Math.max(0, Math.min((now-started)/duration, 1));
      const distance = t*t*(3-2*t) * (path.length-1);
      const i = Math.min(Math.floor(distance), path.length-2);
      const a = path[i], b = path[i+1];
      const position = flying ? L.latLng(a.lat+(b.lat-a.lat)*(distance-i), a.lng+(b.lng-a.lng)*(distance-i)) : end;
      const heading = bearing(flying ? i : path.length-2);
      if (flying) {
        vehicle.setLatLng(position);
        body.style.setProperty("--bearing", heading + "deg");
        hover(Math.max(0, (t-.88)/.12));
        trail.setLatLngs([...path.slice(0,i+1),position]);
      }
      radar?.getElement()?.style.setProperty("--scan", t*720 + "deg");
      parcel?.getElement()?.style.setProperty("--fall", -112*(1-t) + "px");
      if (t === 1) {
        radar?.remove();
        parcel?.remove();
        if (!flying) marker(end, confirmed, 2600);
        if (phase === "upload") body.classList.add("idle");
      }
      // The map moves at display rate; numeric readouts only need ten updates per second.
      if (now-lastUpdate >= 100 || t === 1) {
        lastUpdate = now;
        const altitude = plan.optimalAltitudeM * (flying ? Math.min(1,t*6) : 1);
        useDroneStore.setState({
          actionProgress: Math.floor(t*100),
          droneAnimDone: t === 1,
          droneTelemetry: {
            lat:position.lat, lng:position.lng, alt:Math.round(altitude),
            speed:flying ? Math.round(19.4*Math.min(1,t*6,(1-t)*6)*10)/10 : 0,
            heading, hdop:gnssStatus?.hdop ?? 1.2,
          },
        });
      }
      if (t < 1) frameId = requestAnimationFrame(animate);
    }
    if (duration) frameId = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frameId);
      map.off("resize", frameMap);
      layers.remove();
    };
  }, [drone, action, map]);
  return null;
}
