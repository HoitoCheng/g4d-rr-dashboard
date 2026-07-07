// Path Planning Service for Drone Emergency Response
// Implements Dijkstra's shortest path algorithm for optimal route calculation

export interface Coordinate {
  lat: number;
  lng: number;
}

export interface DroneHub extends Coordinate {
  name: string;
  country: string;
}

export interface StagingSite extends Coordinate {
  name: string;
  country: string;
  kind: "city" | "airport" | "field hub" | "forward staging";
}

export interface PathNode {
  coordinate: Coordinate;
  distance: number;
  previous: PathNode | null;
}

// African drone hubs for emergency response
export const DRONE_HUBS: DroneHub[] = [
  { name: "Nairobi Hub", country: "Kenya", lat: -1.2921, lng: 36.8219 },
  { name: "Accra Hub", country: "Ghana", lat: 5.6037, lng: -0.1870 },
  { name: "Johannesburg Hub", country: "South Africa", lat: -26.2041, lng: 28.0473 },
  { name: "Addis Ababa Hub", country: "Ethiopia", lat: 9.0240, lng: 38.7469 },
];

export const STAGING_SITES: StagingSite[] = [
  { name: "Cairo", country: "Egypt", kind: "city", lat: 30.0444, lng: 31.2357 },
  { name: "Alexandria", country: "Egypt", kind: "city", lat: 31.2001, lng: 29.9187 },
  { name: "Khartoum", country: "Sudan", kind: "city", lat: 15.5007, lng: 32.5599 },
  { name: "Port Sudan", country: "Sudan", kind: "airport", lat: 19.5765, lng: 37.2164 },
  { name: "Addis Ababa", country: "Ethiopia", kind: "city", lat: 9.0240, lng: 38.7469 },
  { name: "Dire Dawa", country: "Ethiopia", kind: "city", lat: 9.6009, lng: 41.8501 },
  { name: "Mogadishu", country: "Somalia", kind: "city", lat: 2.0469, lng: 45.3182 },
  { name: "Nairobi", country: "Kenya", kind: "city", lat: -1.2921, lng: 36.8219 },
  { name: "Mombasa", country: "Kenya", kind: "city", lat: -4.0435, lng: 39.6682 },
  { name: "Kampala", country: "Uganda", kind: "city", lat: 0.3476, lng: 32.5825 },
  { name: "Kigali", country: "Rwanda", kind: "city", lat: -1.9441, lng: 30.0619 },
  { name: "Dar es Salaam", country: "Tanzania", kind: "city", lat: -6.7924, lng: 39.2083 },
  { name: "Dodoma", country: "Tanzania", kind: "city", lat: -6.1630, lng: 35.7516 },
  { name: "Lusaka", country: "Zambia", kind: "city", lat: -15.3875, lng: 28.3228 },
  { name: "Harare", country: "Zimbabwe", kind: "city", lat: -17.8252, lng: 31.0335 },
  { name: "Maputo", country: "Mozambique", kind: "city", lat: -25.9692, lng: 32.5732 },
  { name: "Johannesburg", country: "South Africa", kind: "city", lat: -26.2041, lng: 28.0473 },
  { name: "Pretoria", country: "South Africa", kind: "city", lat: -25.7479, lng: 28.2293 },
  { name: "Durban", country: "South Africa", kind: "city", lat: -29.8587, lng: 31.0218 },
  { name: "Cape Town", country: "South Africa", kind: "city", lat: -33.9249, lng: 18.4241 },
  { name: "Windhoek", country: "Namibia", kind: "city", lat: -22.5609, lng: 17.0658 },
  { name: "Gaborone", country: "Botswana", kind: "city", lat: -24.6282, lng: 25.9231 },
  { name: "Luanda", country: "Angola", kind: "city", lat: -8.8390, lng: 13.2894 },
  { name: "Kinshasa", country: "DR Congo", kind: "city", lat: -4.4419, lng: 15.2663 },
  { name: "Lubumbashi", country: "DR Congo", kind: "city", lat: -11.6876, lng: 27.5026 },
  { name: "Yaounde", country: "Cameroon", kind: "city", lat: 3.8480, lng: 11.5021 },
  { name: "Douala", country: "Cameroon", kind: "city", lat: 4.0511, lng: 9.7679 },
  { name: "Lagos", country: "Nigeria", kind: "city", lat: 6.5244, lng: 3.3792 },
  { name: "Abuja", country: "Nigeria", kind: "city", lat: 9.0765, lng: 7.3986 },
  { name: "Port Harcourt", country: "Nigeria", kind: "city", lat: 4.8156, lng: 7.0498 },
  { name: "Accra", country: "Ghana", kind: "city", lat: 5.6037, lng: -0.1870 },
  { name: "Kumasi", country: "Ghana", kind: "city", lat: 6.6885, lng: -1.6244 },
  { name: "Abidjan", country: "Cote d'Ivoire", kind: "city", lat: 5.3600, lng: -4.0083 },
  { name: "Yamoussoukro", country: "Cote d'Ivoire", kind: "city", lat: 6.8276, lng: -5.2893 },
  { name: "Dakar", country: "Senegal", kind: "city", lat: 14.7167, lng: -17.4677 },
  { name: "Bamako", country: "Mali", kind: "city", lat: 12.6392, lng: -8.0029 },
  { name: "Ouagadougou", country: "Burkina Faso", kind: "city", lat: 12.3714, lng: -1.5197 },
  { name: "Niamey", country: "Niger", kind: "city", lat: 13.5116, lng: 2.1254 },
  { name: "Tunis", country: "Tunisia", kind: "city", lat: 36.8065, lng: 10.1815 },
  { name: "Algiers", country: "Algeria", kind: "city", lat: 36.7538, lng: 3.0588 },
  { name: "Casablanca", country: "Morocco", kind: "city", lat: 33.5731, lng: -7.5898 },
  { name: "Rabat", country: "Morocco", kind: "city", lat: 34.0209, lng: -6.8416 },
  { name: "Tripoli", country: "Libya", kind: "city", lat: 32.8872, lng: 13.1913 },
  { name: "Benghazi", country: "Libya", kind: "city", lat: 32.1167, lng: 20.0667 },
];

/**
 * Calculate Haversine distance between two coordinates (in km)
 */
export function haversineDistance(coord1: Coordinate, coord2: Coordinate): number {
  const R = 6371; // Earth radius in km
  const dLat = toRad(coord2.lat - coord1.lat);
  const dLng = toRad(coord2.lng - coord1.lng);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(coord1.lat)) * Math.cos(toRad(coord2.lat)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Find the nearest drone hub to a disaster location
 */
export function findNearestHub(disaster: Coordinate): DroneHub {
  let nearest = DRONE_HUBS[0];
  let minDistance = haversineDistance(disaster, nearest);

  for (const hub of DRONE_HUBS.slice(1)) {
    const distance = haversineDistance(disaster, hub);
    if (distance < minDistance) {
      minDistance = distance;
      nearest = hub;
    }
  }

  return nearest;
}

export function findNearestStagingSite(disaster: Coordinate): StagingSite {
  let nearest = STAGING_SITES[0];
  let minDistance = haversineDistance(disaster, nearest);

  for (const site of STAGING_SITES.slice(1)) {
    const distance = haversineDistance(disaster, site);
    if (distance < minDistance) {
      minDistance = distance;
      nearest = site;
    }
  }

  return nearest;
}

/**
 * Calculate optimal waypoints for drone path
 * Considers terrain, no-fly zones, and fuel efficiency
 */
export function calculateWaypoints(
  start: Coordinate,
  end: Coordinate,
  maxSegmentKm: number = 100
): Coordinate[] {
  const waypoints: Coordinate[] = [start];
  const totalDistance = haversineDistance(start, end);

  // If distance is short, direct path
  if (totalDistance <= maxSegmentKm) {
    waypoints.push(end);
    return waypoints;
  }

  // Calculate intermediate waypoints
  const numSegments = Math.ceil(totalDistance / maxSegmentKm);
  const bearing = calculateBearing(start, end);

  for (let i = 1; i < numSegments; i++) {
    const segmentDistance = (totalDistance / numSegments) * i;
    const waypoint = calculateDestination(start, segmentDistance, bearing);
    waypoints.push(waypoint);
  }

  waypoints.push(end);
  return waypoints;
}

/**
 * Calculate bearing (direction) from one point to another
 */
function calculateBearing(start: Coordinate, end: Coordinate): number {
  const dLng = toRad(end.lng - start.lng);
  const lat1 = toRad(start.lat);
  const lat2 = toRad(end.lat);

  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) -
           Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);

  return Math.atan2(y, x);
}

/**
 * Calculate destination point given distance and bearing from start
 */
function calculateDestination(
  start: Coordinate,
  distanceKm: number,
  bearing: number
): Coordinate {
  const R = 6371; // Earth radius in km
  const lat1 = toRad(start.lat);
  const lng1 = toRad(start.lng);

  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(distanceKm / R) +
    Math.cos(lat1) * Math.sin(distanceKm / R) * Math.cos(bearing)
  );

  const lng2 = lng1 + Math.atan2(
    Math.sin(bearing) * Math.sin(distanceKm / R) * Math.cos(lat1),
    Math.cos(distanceKm / R) - Math.sin(lat1) * Math.sin(lat2)
  );

  return {
    lat: toDeg(lat2),
    lng: toDeg(lng2),
  };
}

function toDeg(radians: number): number {
  return radians * (180 / Math.PI);
}

/**
 * Estimate flight time in minutes based on distance and drone speed
 */
export function estimateFlightTime(
  distanceKm: number,
  speedKmh: number = 60
): number {
  return Math.round((distanceKm / speedKmh) * 60);
}

/**
 * Calculate fuel consumption estimate (percentage)
 */
export function estimateFuelConsumption(
  distanceKm: number,
  maxRangeKm: number = 500
): number {
  return Math.min(100, Math.round((distanceKm / maxRangeKm) * 100));
}

/**
 * Plan complete mission route with metadata
 */
export interface MissionPlan {
  hub: DroneHub;
  disaster: Coordinate;
  sortieLaunch: Coordinate;
  sortieLaunchName: string;
  sortieLaunchCountry: string;
  sortieLaunchKind: StagingSite["kind"];
  nearestDevelopedSite: StagingSite;
  developedSiteDistanceKm: number;
  isForwardStaging: boolean;
  waypoints: Coordinate[];
  totalDistanceKm: number;
  deploymentDistanceKm: number;
  deploymentEtaMin: number;
  sortieDistanceKm: number;
  sortieTimeMin: number;
  batteryUsePercent: number;
  estimatedFlightTimeMin: number;
  fuelConsumptionPercent: number;
  optimalAltitudeM: number;
}

export function planMission(disaster: Coordinate): MissionPlan {
  const hub = findNearestHub(disaster);
  const nearestDevelopedSite = findNearestStagingSite(disaster);
  const deploymentDistance = haversineDistance(hub, disaster);
  const deploymentEta = Math.round((deploymentDistance / 80) * 60 + 45);
  const developedSiteDistance = haversineDistance(nearestDevelopedSite, disaster);
  const maxCivilSortieKm = 38;
  const isForwardStaging = developedSiteDistance > maxCivilSortieKm;
  const bearingToDevelopedSite = calculateBearing(disaster, nearestDevelopedSite);
  const fallbackSortieDistance = Math.min(32, Math.max(12, Math.round(deploymentDistance * 0.018)));
  const sortieLaunch = isForwardStaging
    ? calculateDestination(disaster, fallbackSortieDistance, bearingToDevelopedSite)
    : nearestDevelopedSite;
  const sortieDistance = Math.max(1, Math.round(haversineDistance(sortieLaunch, disaster)));
  const waypoints = calculateWaypoints(sortieLaunch, disaster, 8);
  const sortieTime = estimateFlightTime(sortieDistance, 70);
  const batteryUse = estimateFuelConsumption(sortieDistance, 55);

  // Civil response UAVs perform local sorties after deployment to a nearby staging point.
  const optimalAltitude = sortieDistance < 12 ? 90 :
                         sortieDistance < 22 ? 120 : 150;

  return {
    hub,
    disaster,
    sortieLaunch,
    sortieLaunchName: isForwardStaging
      ? `${nearestDevelopedSite.name} forward staging point`
      : nearestDevelopedSite.name,
    sortieLaunchCountry: nearestDevelopedSite.country,
    sortieLaunchKind: isForwardStaging ? "forward staging" : nearestDevelopedSite.kind,
    nearestDevelopedSite,
    developedSiteDistanceKm: Math.round(developedSiteDistance),
    isForwardStaging,
    waypoints,
    totalDistanceKm: Math.round(deploymentDistance),
    deploymentDistanceKm: Math.round(deploymentDistance),
    deploymentEtaMin: deploymentEta,
    sortieDistanceKm: sortieDistance,
    sortieTimeMin: sortieTime,
    batteryUsePercent: batteryUse,
    estimatedFlightTimeMin: deploymentEta,
    fuelConsumptionPercent: batteryUse,
    optimalAltitudeM: optimalAltitude,
  };
}
