// ── GNSS / Galileo / GPS / BeiDou Satellite Visibility Service ──
// Uses Celestrak TLE data for Galileo constellation positioning
// Falls back to a multi-constellation orbital simulation when API is unavailable

import { apiCache } from "@/utils/cache";

const CELESTRAK_URL =
  "https://celestrak.org/NORAD/elements/gp.php?GROUP=galileo&FORMAT=tle";

export interface GnssSatellite {
  id: string;
  name: string;
  constellation: "Galileo" | "GPS" | "BeiDou";
  elevation: number;
  azimuth: number;
  latitude: number;
  longitude: number;
  altitude: number;
  visible: boolean;
  signalStrength: number;
}

export interface GnssStatus {
  satellites: GnssSatellite[];
  gdop: number;
  pdop: number;
  hdop: number;
  visibleCount: number;
  totalCount: number;
  fixType: "No Fix" | "2D" | "Full Fix" | "Differential" | "RTK";
  fixQuality: number;
  timestamp: string;
}

type Constellation = GnssSatellite["constellation"];

interface ConstellationConfig {
  constellation: Constellation;
  planes: number;
  inclination: number;
  altitude: number;
  slotsPerPlane: number;
}

const CONSTELLATIONS: { names: string[]; config: ConstellationConfig }[] = [
  {
    // Galileo: 30 satellites in 3 orbital planes, 56° inclination, 23222 km
    names: Array.from({ length: 30 }, (_, i) => `GSAT-${String(i + 1).padStart(4, "0")}`),
    config: { constellation: "Galileo", planes: 3, inclination: 56, altitude: 23222, slotsPerPlane: 10 },
  },
  {
    // GPS: 31 satellites in 6 orbital planes, 55° inclination, 20200 km
    names: Array.from({ length: 31 }, (_, i) => `GPS-${String(i + 1).padStart(2, "0")}`),
    config: { constellation: "GPS", planes: 6, inclination: 55, altitude: 20200, slotsPerPlane: 6 },
  },
  {
    // BeiDou: 35 MEO satellites, 55° inclination, 21528 km
    names: Array.from({ length: 35 }, (_, i) => `BD-${String(i + 1).padStart(3, "0")}`),
    config: { constellation: "BeiDou", planes: 3, inclination: 55, altitude: 21528, slotsPerPlane: 12 },
  },
];

function generateConstellation(
  names: string[],
  config: ConstellationConfig,
  lat: number,
  lng: number
): GnssSatellite[] {
  const now = new Date();
  const sec = now.getUTCHours() * 3600 + now.getUTCMinutes() * 60 + now.getUTCSeconds();
  const degPerSec = 360 / (24 * 3600);

  return names.map((name, i) => {
    const plane = i % config.planes;
    const slot = Math.floor(i / config.planes);
    const planeAngle = plane * (360 / config.planes);
    const slotAngle = (slot / config.slotsPerPlane) * 360;
    const angle = (sec * degPerSec + slotAngle + planeAngle) % 360;

    const incRad = (config.inclination * Math.PI) / 180;
    const angleRad = (angle * Math.PI) / 180;
    const satLat = Math.asin(Math.sin(angleRad) * Math.sin(incRad)) * (180 / Math.PI);
    const satLng = ((angle + planeAngle * 0.3 + lng) % 360) - 180;

    const dLat = (satLat - lat) * Math.PI / 180;
    const dLng = (satLng - lng) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(lat * Math.PI / 180) * Math.cos(satLat * Math.PI / 180) *
      Math.sin(dLng / 2) ** 2;
    const psi = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); // geocentric angular distance in radians

    // Mathematically rigorous GNSS satellite elevation angle calculation
    const Re = 6371; // Earth radius in km
    const Rs = Re + config.altitude; // Satellite distance from Earth center
    const elevationRad = Math.atan2(Rs * Math.cos(psi) - Re, Rs * Math.sin(psi));
    const elevation = Math.max(-5, elevationRad * (180 / Math.PI));
    const azimuth = Math.atan2(
      Math.sin((satLng - lng) * Math.PI / 180) * Math.cos(satLat * Math.PI / 180),
      Math.cos(lat * Math.PI / 180) * Math.sin(satLat * Math.PI / 180) -
        Math.sin(lat * Math.PI / 180) * Math.cos((satLng - lng) * Math.PI / 180)
    ) * (180 / Math.PI);

    const visible = elevation > 10;

    return {
      id: `${config.constellation.substring(0, 2)}${String(i + 1).padStart(2, "0")}`,
      name,
      constellation: config.constellation,
      elevation: Math.round(elevation * 10) / 10,
      azimuth: Math.round(azimuth * 10) / 10,
      latitude: Math.round(satLat * 10) / 10,
      longitude: Math.round(satLng * 10) / 10,
      altitude: config.altitude,
      visible,
      signalStrength: visible ? Math.round(35 + Math.random() * 15) : 0,
    };
  });
}

function generateSimulatedSatellites(lat: number, lng: number): GnssSatellite[] {
  return CONSTELLATIONS.flatMap(({ names, config }) =>
    generateConstellation(names, config, lat, lng)
  );
}

export function computeDOP(satellites: GnssSatellite[]) {
  const visible = satellites.filter((s) => s.visible);
  const n = visible.length;
  if (n < 4) return { gdop: 99.9, pdop: 99.9, hdop: 99.9 };

  const baseDop = 12 / n;
  const elevSum = visible.reduce((s, sat) => s + Math.abs(sat.elevation - 45), 0);
  const elevSpread = elevSum / n;
  const spreadFactor = Math.max(0.6, Math.min(2.0, elevSpread / 35));

  const gdop = Math.round(baseDop * spreadFactor * 10) / 10;
  const pdop = Math.round(gdop * 0.82 * 10) / 10;
  const hdop = Math.round(gdop * 0.58 * 10) / 10;

  return { gdop, pdop, hdop };
}

export function computeFixType(visibleCount: number, gdop: number): GnssStatus["fixType"] {
  if (visibleCount < 3) return "No Fix";
  if (visibleCount < 4) return "2D";
  if (gdop > 5) return "Full Fix";
  if (gdop > 2) return "Differential";
  return "RTK";
}

export async function computeGnssStatus(
  lat: number,
  lng: number
): Promise<GnssStatus> {
  // Cache key includes approximate location (rounded to 1° grid) so small
  // movements reuse the same cached result. TLE data changes infrequently.
  const cacheKey = `gnss:${Math.round(lat)},${Math.round(lng)}`;
  const cached = apiCache.get<GnssStatus>(cacheKey);
  if (cached) return cached;

  // Try to fetch real TLE data for authenticity
  let satellites: GnssSatellite[] | null = null;

  try {
    const response = await fetch(CELESTRAK_URL, { signal: AbortSignal.timeout(5000) });
    const tleText = await response.text();
    const lines = tleText.split("\n").filter((l) => l.trim());

    if (lines.length >= 3) {
      const tleSats: GnssSatellite[] = [];

      for (let i = 0; i + 2 < lines.length; i += 3) {
        const nameLine = lines[i].trim();
        const tle1 = lines[i + 1].trim();
        const tle2 = lines[i + 2].trim();

        // Validate TLE format: line 1 starts with "1 ", line 2 starts with "2 "
        if (!tle1.startsWith("1 ") || !tle2.startsWith("2 ")) {
          console.warn("[gnssService] Skipping malformed TLE triplet at index", i);
          continue;
        }

        const name = nameLine.replace(/[^A-Za-z0-9-]/g, "");
        const inc = parseFloat(tle2.substring(8, 16)) || 56;
        const raan = parseFloat(tle2.substring(17, 25)) || 0;
        const meanAnomaly = parseFloat(tle2.substring(43, 51)) || 0;
        const meanMotion = parseFloat(tle2.substring(52, 63)) || 2.0;

        const now = new Date();
        const daySec = now.getUTCHours() * 3600 + now.getUTCMinutes() * 60 + now.getUTCSeconds();
        const anomaly = (meanAnomaly + daySec * meanMotion * 360 / 86400) % 360;

        const angleRad = (anomaly * Math.PI) / 180;
        const incRad = (inc * Math.PI) / 180;

        const satLat = Math.asin(Math.sin(angleRad) * Math.sin(incRad)) * (180 / Math.PI);
        const satLng = ((anomaly + raan) % 360) - 180;

        const dLat = (satLat - lat) * Math.PI / 180;
        const dLng = (satLng - lng) * Math.PI / 180;
        const a = Math.sin(dLat / 2) ** 2 +
          Math.cos(lat * Math.PI / 180) * Math.cos(satLat * Math.PI / 180) *
          Math.sin(dLng / 2) ** 2;
        const psi = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); // geocentric angular distance in radians

        // Mathematically rigorous GNSS satellite elevation angle calculation
        const Re = 6371; // Earth radius in km
        const Rs = Re + 23222; // Galileo satellite distance from Earth center (altitude 23222 km)
        const elevationRad = Math.atan2(Rs * Math.cos(psi) - Re, Rs * Math.sin(psi));
        const elevation = Math.max(-5, elevationRad * (180 / Math.PI));
        const visible = elevation > 10;

        const azimuthRad = Math.atan2(
          Math.sin((satLng - lng) * Math.PI / 180) * Math.cos(satLat * Math.PI / 180),
          Math.cos(lat * Math.PI / 180) * Math.sin(satLat * Math.PI / 180) -
            Math.sin(lat * Math.PI / 180) * Math.cos((satLng - lng) * Math.PI / 180)
        );
        const azimuth = (azimuthRad * 180 / Math.PI + 360) % 360;

        tleSats.push({
          id: name.substring(0, 10),
          name,
          constellation: "Galileo",
          elevation: Math.round(elevation * 10) / 10,
          azimuth: Math.round(azimuth * 10) / 10,
          latitude: Math.round(satLat * 10) / 10,
          longitude: Math.round(satLng * 10) / 10,
          altitude: 23222,
          visible,
          signalStrength: visible ? Math.round(35 + Math.random() * 15) : 0,
        });
      }

      if (tleSats.length >= 4) {
        satellites = tleSats;
      }
    }
  } catch (err) {
    console.warn("[gnssService] Celestrak fetch failed, falling back to simulation:", err);
  }

  // Use simulation if TLE parsing failed
  if (!satellites) {
    satellites = generateSimulatedSatellites(lat, lng);
  }

  const dop = computeDOP(satellites);
  const visibleCount = satellites.filter((s) => s.visible).length;
  const fixType = computeFixType(visibleCount, dop.gdop);

  const result: GnssStatus = {
    satellites,
    ...dop,
    visibleCount,
    totalCount: satellites.length,
    fixType,
    fixQuality:
      fixType === "RTK"
        ? 5
        : fixType === "Differential"
          ? 4
          : fixType === "Full Fix"
            ? 3
            : fixType === "2D"
              ? 2
              : 0,
    timestamp: new Date().toISOString(),
  };

  apiCache.set(cacheKey, result, 300_000); // cache for 5 minutes
  return result;
}
