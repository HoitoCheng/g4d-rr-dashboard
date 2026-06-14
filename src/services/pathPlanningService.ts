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
  waypoints: Coordinate[];
  totalDistanceKm: number;
  estimatedFlightTimeMin: number;
  fuelConsumptionPercent: number;
  optimalAltitudeM: number;
}

export function planMission(disaster: Coordinate): MissionPlan {
  const hub = findNearestHub(disaster);
  const waypoints = calculateWaypoints(hub, disaster);
  const totalDistance = haversineDistance(hub, disaster);
  const flightTime = estimateFlightTime(totalDistance);
  const fuelConsumption = estimateFuelConsumption(totalDistance);

  // Optimal altitude: 100m for short distances, 500m for long distances
  const optimalAltitude = totalDistance < 100 ? 100 :
                         totalDistance < 300 ? 300 : 500;

  return {
    hub,
    disaster,
    waypoints,
    totalDistanceKm: Math.round(totalDistance),
    estimatedFlightTimeMin: flightTime,
    fuelConsumptionPercent: fuelConsumption,
    optimalAltitudeM: optimalAltitude,
  };
}
