import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import { useDroneStore } from "../stores/drone";
import { useDisasterStore } from "../stores/disaster";
import { planMission } from "@/services/pathPlanningService";

function svgIcon(svg: string, size: number) {
  return L.divIcon({
    className: "",
    html: `<div style="width:${size}px;height:${size}px;line-height:1">${svg}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

const DRONE_SVG = `<svg viewBox="0 0 64 64" fill="none"><filter id="s" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#0f172a" flood-opacity=".35"/></filter><g filter="url(#s)"><circle cx="32" cy="32" r="29" fill="#fff" opacity=".92"/><ellipse cx="32" cy="42" rx="13" ry="4" fill="#ff6715" opacity="0.85"/><rect x="28" y="22" width="8" height="18" rx="3" fill="#ff6715"/><line x1="13" y1="28" x2="28" y2="25" stroke="#ff6715" stroke-width="3" stroke-linecap="round"/><line x1="51" y1="28" x2="36" y2="25" stroke="#ff6715" stroke-width="3" stroke-linecap="round"/><ellipse cx="11" cy="24" rx="9" ry="3" fill="#ff6715" opacity="0.7"/><ellipse cx="53" cy="24" rx="9" ry="3" fill="#ff6715" opacity="0.7"/><rect x="31" y="29" width="2" height="8" rx="0.5" fill="#fff"/><rect x="29" y="32" width="6" height="2" rx="0.5" fill="#fff"/><circle cx="32" cy="20" r="3" fill="#e74c3c" opacity="0.95"/></g></svg>`;
const FIRE_SVG = `<svg viewBox="0 0 48 48" fill="none"><path d="M24 4C24 4 12 18 12 28C12 34.627 17.373 40 24 40C30.627 40 36 34.627 36 28C36 18 24 4 24 4Z" fill="#e74c3c" opacity="0.85"/><path d="M24 10C24 10 16 20 16 28C16 32.418 19.582 36 24 36C28.418 36 32 32.418 32 28C32 20 24 10 24 10Z" fill="#ff6715" opacity="0.7"/><path d="M24 16C24 16 20 23 20 28C20 30.209 21.791 32 24 32C26.209 32 28 30.209 28 28C28 23 24 16 24 16Z" fill="#fdb961" opacity="0.6"/></svg>`;
const PERSON_SVG = `<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="14" r="6" fill="#27ae60" opacity="0.9"/><path d="M12 42C12 33.716 17.373 28 24 28C30.627 28 36 33.716 36 42" fill="#27ae60" opacity="0.8"/><rect x="23" y="10" width="2" height="8" rx="0.5" fill="#fff"/><rect x="20" y="13" width="8" height="2" rx="0.5" fill="#fff"/><circle cx="24" cy="28" r="14" stroke="#e74c3c" stroke-width="1.5" fill="none" opacity="0.5" stroke-dasharray="3,3"/></svg>`;
const DROP_SVG = `<svg viewBox="0 0 48 48" fill="none"><path d="M24 8C14.627 8 8 14.627 8 20H40C40 14.627 33.373 8 24 8Z" fill="#3498db" opacity="0.7"/><line x1="24" y1="20" x2="24" y2="32" stroke="#3498db" stroke-width="1.2"/><rect x="18" y="30" width="12" height="10" rx="2" fill="#e67e22"/><rect x="21" y="33" width="6" height="4" rx="1" fill="#fff" opacity="0.5"/></svg>`;
const SYNC_SVG = `<svg viewBox="0 0 48 48" fill="none"><ellipse cx="24" cy="36" rx="8" ry="5" fill="#9b59b6" opacity="0.6"/><rect x="22" y="8" width="4" height="18" rx="1" fill="#9b59b6"/><path d="M14 26C14 26 20 20 24 20C28 20 34 26 34 26" fill="none" stroke="#9b59b6" stroke-width="2" opacity="0.8"/><path d="M16 16C16 16 20 12 24 12C28 12 32 16 32 16" fill="none" stroke="#9b59b6" stroke-width="1.5" opacity="0.5"/></svg>`;

const DRONE_ACTIVE_ICON = svgIcon(DRONE_SVG, 52);
const FIRE_ICON = svgIcon(FIRE_SVG, 32);
const PERSON_ICON = svgIcon(PERSON_SVG, 32);
const DROP_ICON = svgIcon(DROP_SVG, 32);
const SYNC_ICON = svgIcon(SYNC_SVG, 40);

type ManagedLayers = L.Layer[] & { _cleanup?: () => void };

/** Generate smooth curved path points between two coordinates */
function buildFlightPath(fromLat: number, fromLng: number, toLat: number, toLng: number, steps: number) {
  const points: [number, number][] = [];
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    // S-curve offset for a realistic curved path
    const curve = Math.sin(t * Math.PI) * 0.4;
    const lat = fromLat + (toLat - fromLat) * t + curve * (toLng - fromLng) * 0.15;
    const lng = fromLng + (toLng - fromLng) * t - curve * (toLat - fromLat) * 0.15;
    points.push([lat, lng]);
  }
  points.push([toLat, toLng]);
  return points;
}

export default function DroneSimulation() {
  const map = useMap();
  const drone = useDroneStore((s) => s.drone);
  const droneAction = useDroneStore((s) => s.droneAction);
  const layersRef = useRef<L.Layer[]>([]);

  useEffect(() => {
    if (!drone || !droneAction) {
      layersRef.current.forEach((l) => l.remove());
      layersRef.current = [];
      return;
    }

    layersRef.current.forEach((l) => l.remove());
    layersRef.current = [];
    const allLayers: ManagedLayers = [];
    const type = droneAction.split("-")[0];

    // Read events and gnssStatus directly from store — non-reactively,
    // so this effect only re-runs when drone/droneAction actually changes
    const { events, gnssStatus, selectedDisasterId } = useDisasterStore.getState();

    const highRiskEvents = events.filter((e) => e.riskLevel === "High");
    const selectedEvent = events.find((event) => event.id === selectedDisasterId);
    const target = selectedEvent ?? (highRiskEvents.length > 0 ? highRiskEvents[0] : events[0]);
    if (!target) return;

    const missionPlan = planMission({ lat: target.lat, lng: target.lng });
    const launch = missionPlan.sortieLaunch;
    const gnssInfo = gnssStatus
      ? `Galileo: ${gnssStatus.visibleCount}/30 | GDOP: ${gnssStatus.gdop.toFixed(1)}`
      : "Acquiring GNSS...";

    // ── Common: flight path from local launch site to target ──
    const flightPath = buildFlightPath(launch.lat, launch.lng, target.lat, target.lng, 90);

    // Planned route (dashed line)
    const route = L.polyline(
      [[launch.lat, launch.lng], [target.lat, target.lng]],
      { color: "#ff6715", weight: 3, dashArray: "8, 6", opacity: 0.68, interactive: false }
    ).addTo(map);
    allLayers.push(route);

    const launchMarker = L.circleMarker([launch.lat, launch.lng], {
      radius: 8,
      color: "#16a34a",
      fillColor: "#22c55e",
      fillOpacity: 0.9,
      weight: 2,
      interactive: false,
    }).addTo(map);
    allLayers.push(launchMarker);

    // Disaster zone indicator
    const zone = L.circle([target.lat, target.lng], {
      radius: 60000,
      color: "#e74c3c",
      fillColor: "#e74c3c",
      fillOpacity: 0.06,
      weight: 1,
      opacity: 0.4,
      interactive: false,
    }).addTo(map);
    allLayers.push(zone);

    // Disaster marker at target
    const eventMarker = L.marker([target.lat, target.lng], {
      icon: target.type === "Wildfire" ? FIRE_ICON : DROP_ICON,
    }).addTo(map);
    eventMarker.bindPopup(
      `<b>${target.type}</b><br/>${target.location}<br/>Risk: ${target.riskLevel}`
    );
    allLayers.push(eventMarker);

    if (type === "preview") {
      const standby = L.marker([launch.lat, launch.lng], { icon: DRONE_ACTIVE_ICON }).addTo(map);
      standby.bindPopup(
        `<b>${missionPlan.sortieLaunchName}</b><br/>Civil drone ready<br/>${missionPlan.sortieDistanceKm} km sortie → ${target.location}`
      );
      allLayers.push(standby);
      map.fitBounds([[launch.lat, launch.lng], [target.lat, target.lng]], {
        padding: [120, 120],
        maxZoom: 10,
        animate: true,
        duration: 1.2,
      });
    }

    // ── Takeoff: smooth 60fps animated flight ──
    if (type === "takeoff") {
      const trail = L.polyline([], {
        color: "#ff6715", weight: 3, opacity: 0.7, interactive: false,
      }).addTo(map);
      allLayers.push(trail);

      const droneMarker = L.marker([launch.lat, launch.lng], { icon: DRONE_ACTIVE_ICON }).addTo(map);
      allLayers.push(droneMarker);

      // Persistent pulse ring (reuse instead of recreate)
      const pulse = L.circleMarker(flightPath[0], {
        radius: 10, color: "#ff6715", fillColor: "#ff6715",
        fillOpacity: 0.15, weight: 1, opacity: 0.3, interactive: false,
      }).addTo(map);
      allLayers.push(pulse);

      const totalSteps = flightPath.length;
      const startTime = performance.now();
      let animId = 0;

      function frame(now: number) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / (totalSteps * 55), 1); // visible flight, about 5s
        const idx = Math.min(Math.floor(progress * totalSteps), totalSteps - 1);

        const pt = flightPath[idx];
        droneMarker.setLatLng(pt);
        trail.setLatLngs(flightPath.slice(0, idx + 1));
        pulse.setLatLng(pt);
        pulse.setRadius(10 + Math.sin(progress * 16) * 5);

        // Telemetry
        const speed = 55 + Math.round(Math.sin(progress * 20) * 12);
        const heading = idx < totalSteps - 1
          ? Math.abs(Math.round(Math.atan2(
              flightPath[idx + 1][1] - pt[1], flightPath[idx + 1][0] - pt[0]
            ) * 180 / Math.PI)) % 360
          : 0;

        useDroneStore.setState({
          droneTelemetry: {
            lat: pt[0], lng: pt[1], alt: 80 + Math.round(Math.sin(progress * 12) * 30),
            speed, heading, hdop: gnssStatus?.hdop ?? 1.2,
          },
        });

        if (progress < 1) {
          animId = requestAnimationFrame(frame);
        } else {
          useDroneStore.setState({ droneAnimDone: true });
        }
      }

      animId = requestAnimationFrame(frame);
      allLayers._cleanup = () => cancelAnimationFrame(animId);
      map.fitBounds([[launch.lat, launch.lng], [target.lat, target.lng]], {
        padding: [120, 120],
        maxZoom: 10,
        animate: true,
        duration: 1.2,
      });
    }

    // ── Rescue: IR scan with rotating scan line ──
    if (type === "rescue") {
      const person = L.marker([target.lat + 0.08, target.lng - 0.08], {
        icon: PERSON_ICON,
      }).addTo(map);
      person.bindPopup(`IR Target Found<br/>${target.location}<br/>Galileo SAR Confirmed`);
      allLayers.push(person);

      // Scanning ring that pulses (40 cycles then complete)
      let scanStep = 0;
      const scan = setInterval(() => {
        if (scanStep >= 40) {
          clearInterval(scan);
          useDroneStore.setState({ droneAnimDone: true });
          return;
        }
        // Remove old scan ring
        if (allLayers.length > 4) {
          const old = allLayers[4];
          if (old && "_isScan" in old) {
            old.remove();
            allLayers.splice(4, 1);
          }
        }
        const r = 3000 + (scanStep % 20) * 1500;
        const scanRing = L.circle([target.lat + 0.08, target.lng - 0.08], {
          radius: r,
          color: "#e74c3c",
          fillColor: "#e74c3c",
          fillOpacity: Math.max(0, 0.12 - (scanStep % 20) * 0.006),
          weight: 1.5,
          opacity: Math.max(0, 0.5 - (scanStep % 20) * 0.025),
          interactive: false,
        });
        Object.assign(scanRing, { _isScan: true });
        scanRing.addTo(map);
        allLayers.push(scanRing);
        scanStep++;
      }, 100);

      allLayers._cleanup = () => clearInterval(scan);
      map.flyTo([target.lat, target.lng], 9, { duration: 1.5 });
    }

    // ── Supply drop ──
    if (type === "drop") {
      // Animate parachute drop
      const startAlt = L.marker([target.lat, target.lng + 0.05], {
        icon: DROP_ICON,
      }).addTo(map);
      allLayers.push(startAlt);

      let dropStep = 0;
      const drop = setInterval(() => {
        if (dropStep > 15) {
          clearInterval(drop);
          startAlt.setLatLng([target.lat, target.lng]);
          // Drop zone confirmation
          const zone2 = L.circle([target.lat, target.lng], {
            radius: 2000,
            color: "#27ae60",
            fillColor: "#27ae60",
            fillOpacity: 0.15,
            weight: 2,
            opacity: 0.6,
            interactive: false,
          }).addTo(map);
          allLayers.push(zone2);

          // Success flash
          const flash = L.circleMarker([target.lat, target.lng], {
            radius: 20,
            color: "#27ae60",
            fillColor: "#27ae60",
            fillOpacity: 0.4,
            weight: 0,
            interactive: false,
          }).addTo(map);
          allLayers.push(flash);
          setTimeout(() => flash.remove(), 800);

          useDroneStore.setState({
            droneTelemetry: {
              lat: target.lat, lng: target.lng, alt: 0,
              speed: 0, heading: 0, hdop: gnssStatus?.hdop ?? 1.2,
            },
            droneAnimDone: true,
          });
          return;
        }
        const t = dropStep / 15;
        const eased = 1 - Math.pow(1 - t, 1.5);
        const offset = 0.05 * (1 - eased);
        startAlt.setLatLng([target.lat + offset * 0.3, target.lng + offset * 0.3]);
        useDroneStore.setState({
          droneTelemetry: {
            lat: target.lat, lng: target.lng, alt: Math.round(150 * (1 - eased)),
            speed: 12 + dropStep * 2, heading: 180, hdop: gnssStatus?.hdop ?? 1.2,
          },
        });
        dropStep++;
      }, 100);

      allLayers._cleanup = () => clearInterval(drop);
      map.flyTo([target.lat, target.lng], 10, { duration: 1.5 });
    }

    // ── Upload to G4D ──
    if (type === "upload") {
      // Scanning upload animation
      let upStep = 0;
      const upload = setInterval(() => {
        if (upStep > 30) {
          clearInterval(upload);
          useDroneStore.setState({ droneAnimDone: true });
          return;
        }
        // Expanding ring from center
        const c = map.getCenter();
        const ring = L.circle(c, {
          radius: upStep * 10000,
          color: "#9b59b6",
          fillColor: "#9b59b6",
          fillOpacity: Math.max(0, 0.06 - upStep * 0.002),
          weight: 1,
          opacity: Math.max(0, 0.3 - upStep * 0.01),
          interactive: false,
        }).addTo(map);
        allLayers.push(ring);

        if (upStep === 15) {
          const sync = L.marker(c, { icon: SYNC_ICON }).addTo(map);
          sync.bindPopup(`Data Sync Complete<br/>${events.length} events uploaded<br/>${gnssInfo}`);
          allLayers.push(sync);
        }
        upStep++;
      }, 80);

      allLayers._cleanup = () => clearInterval(upload);
    }

    layersRef.current = allLayers;

    return () => {
      allLayers._cleanup?.();
      allLayers.forEach((l) => l.remove());
    };
  }, [drone, droneAction, map]);

  return null;
}
