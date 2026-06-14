/**
 * GNSS-based Drone Path Planning
 * 
 * Generates real drone search & rescue / relief delivery routes
 * using GNSS coordinates for waypoint navigation.
 * 
 * Patterns:
 * - LAWNMOWER: Grid search pattern (search & rescue)
 * - SPIRAL: Concentric spiral (precision search)
 * - RADIAL: Star pattern from hub (rapid assessment)
 * - SUPPLY: Direct route with drop points (relief delivery)
 */

const DRONE_PARAMS = {
  SPEED_KMH: 60,         // cruising speed
  RANGE_KM: 80,          // max range
  FLIGHT_ALT_M: 120,     // typical flight altitude
  SWATH_WIDTH_KM: 0.5,   // camera/sensor swath width
  BATTERY_MINUTES: 45,
  PAYLOAD_KG: 5,
}

const DRONE_HUBS = [
  { name: 'Nairobi Hub',     lat: -1.2921, lng: 36.8219, region: 'East Africa',       drones: 12, type: 'regional' },
  { name: 'Accra Hub',       lat: 5.6037,  lng: -0.1870, region: 'West Africa',       drones: 8,  type: 'regional' },
  { name: 'Johannesburg Hub',lat: -26.2041,lng: 28.0473, region: 'Southern Africa',   drones: 10, type: 'regional' },
  { name: 'Addis Ababa Hub', lat: 9.0240,  lng: 38.7469, region: 'Horn of Africa',    drones: 6,  type: 'regional' },
  { name: 'Lagos Hub',       lat: 6.5244,  lng: 3.3792,  region: 'West Africa',       drones: 5,  type: 'tactical' },
  { name: 'Kinshasa Hub',    lat: -4.4419, lng: 15.2663, region: 'Central Africa',    drones: 4,  type: 'tactical' },
  { name: 'Cairo Hub',       lat: 30.0444, lng: 31.2357, region: 'North Africa',      drones: 7,  type: 'regional' },
  { name: 'Maputo Hub',      lat: -25.9692,lng: 32.5732, region: 'Southeast Africa',  drones: 3,  type: 'tactical' },
]

function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
}

function bearing(lat1, lng1, lat2, lng2) {
  const dLng = (lng2 - lng1) * Math.PI / 180
  const y = Math.sin(dLng) * Math.cos(lat2 * Math.PI / 180)
  const x = Math.cos(lat1 * Math.PI / 180) * Math.sin(lat2 * Math.PI / 180) -
            Math.sin(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.cos(dLng)
  let brng = Math.atan2(y, x) * 180 / Math.PI
  return (brng + 360) % 360
}

function destination(lat, lng, bearing_deg, distance_km) {
  const R = 6371
  const brng = bearing_deg * Math.PI / 180
  const d = distance_km / R
  const lat1 = lat * Math.PI / 180
  const lng1 = lng * Math.PI / 180
  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(brng))
  const lng2 = lng1 + Math.atan2(Math.sin(brng) * Math.sin(d) * Math.cos(lat1), Math.cos(d) - Math.sin(lat1) * Math.sin(lat2))
  return { lat: +lat2.toFixed(5), lng: +lng2.toFixed(5) }
}

/**
 * Generate lawnmower search pattern over a target area
 */
function generateLawnmowerPattern(centerLat, centerLng, sizeKm, heading, swathKm = DRONE_PARAMS.SWATH_WIDTH_KM) {
  const waypoints = []
  const halfSize = sizeKm / 2
  const passes = Math.ceil(sizeKm / swathKm) + 2
  
  for (let i = 0; i < passes; i++) {
    const offset = -halfSize + i * swathKm
    // Compute perpendicular direction
    const perpBearing = (heading + 90) % 360
    const startOffset = destination(centerLat, centerLng, heading + 180, halfSize)
    const perpPoint = destination(startOffset.lat, startOffset.lng, perpBearing, offset)
    const endPoint = destination(perpPoint.lat, perpPoint.lng, heading, sizeKm)
    
    if (i % 2 === 0) {
      waypoints.push({ lat: perpPoint.lat, lng: perpPoint.lng, wp: i + 1, action: 'scan_start' })
      waypoints.push({ lat: endPoint.lat, lng: endPoint.lng, wp: i + 2, action: 'scan_end' })
    } else {
      waypoints.push({ lat: endPoint.lat, lng: endPoint.lng, wp: i + 1, action: 'scan_start' })
      waypoints.push({ lat: perpPoint.lat, lng: perpPoint.lng, wp: i + 2, action: 'scan_end' })
    }
  }
  return waypoints
}

/**
 * Generate spiral search pattern for precision search
 */
function generateSpiralPattern(centerLat, centerLng, radiusKm, turns = 6) {
  const waypoints = []
  for (let i = 0; i <= turns * 20; i++) {
    const t = i / 20
    const r = (t / turns) * radiusKm
    const angle = t * 2 * Math.PI
    const pt = destination(centerLat, centerLng, (angle * 180 / Math.PI) % 360, r)
    waypoints.push({
      lat: pt.lat, lng: pt.lng,
      wp: i + 1,
      action: i === 0 ? 'search_start' : i === turns * 20 ? 'search_end' : 'scan',
    })
  }
  return waypoints
}

/**
 * Generate radial search pattern (star from hub)
 */
function generateRadialPattern(centerLat, centerLng, arms, rangeKm) {
  const waypoints = []
  for (let a = 0; a < arms; a++) {
    const brng = (360 / arms) * a
    const startPt = destination(centerLat, centerLng, brng, 1) // 1km from center
    const endPt = destination(centerLat, centerLng, brng, rangeKm)
    waypoints.push({ lat: startPt.lat, lng: startPt.lng, wp: waypoints.length + 1, action: 'radial_out' })
    waypoints.push({ lat: endPt.lat, lng: endPt.lng, wp: waypoints.length + 1, action: 'turn' })
    waypoints.push({ lat: startPt.lat, lng: startPt.lng, wp: waypoints.length + 1, action: 'radial_back' })
  }
  return waypoints
}

/**
 * Generate supply drop route (hub → multiple drop points → hub)
 */
function generateSupplyRoute(hubLat, hubLng, dropPoints, returnToBase = true) {
  const waypoints = []
  waypoints.push({ lat: hubLat, lng: hubLng, wp: 1, action: 'depart' })
  dropPoints.forEach((dp, i) => {
    waypoints.push({
      lat: dp.lat, lng: dp.lng,
      wp: i * 2 + 2,
      action: 'supply_drop',
      payload: dp.payload || 'emergency_kit',
    })
  })
  if (returnToBase) {
    waypoints.push({ lat: hubLat, lng: hubLng, wp: waypoints.length + 1, action: 'return' })
  }
  return waypoints
}

/**
 * Complete mission planner: analyzes disaster, selects best pattern, generates waypoints
 */
export function planDroneMission(eventData, searchPattern = 'auto') {
  const { lat, lng, type, riskLevel, location } = eventData
  
  // Find nearest hub
  let bestHub = null, bestDist = Infinity
  for (const hub of DRONE_HUBS) {
    const dist = haversine(lat, lng, hub.lat, hub.lng)
    if (dist < bestDist) { bestDist = dist; bestHub = hub }
  }

  // Determine search pattern based on disaster type and risk
  const patternType = searchPattern === 'auto'
    ? (type === 'Flood' ? 'lawnmower'
      : type === 'Wildfire' ? 'radial'
      : type === 'Drought' ? 'lawnmower'
      : 'lawnmower')
    : searchPattern

  // Search area size based on risk level
  const searchRadius = riskLevel === 'High' ? 15 : riskLevel === 'Medium' ? 10 : 5
  const searchSize = searchRadius * 2

  let waypoints, pattern
  switch (patternType) {
    case 'lawnmower':
      pattern = { type: 'lawnmower', label: 'Grid Search Pattern' }
      waypoints = generateLawnmowerPattern(lat, lng, searchSize, 0)
      break
    case 'spiral':
      pattern = { type: 'spiral', label: 'Spiral Search' }
      waypoints = generateSpiralPattern(lat, lng, searchRadius)
      break
    case 'radial':
      pattern = { type: 'radial', label: 'Radial Assessment' }
      waypoints = generateRadialPattern(lat, lng, 8, searchRadius)
      break
    default:
      pattern = { type: 'lawnmower', label: 'Grid Search Pattern' }
      waypoints = generateLawnmowerPattern(lat, lng, searchSize, 0)
  }

  // Calculate mission metrics
  const totalDist = waypoints.reduce((sum, wp, i) => {
    if (i === 0) return 0
    return sum + haversine(wp.lat, wp.lng, waypoints[i-1].lat, waypoints[i-1].lng)
  }, 0)
  
  const flightTime = Math.round((totalDist / DRONE_PARAMS.SPEED_KMH) * 60)
  const fuelRequired = Math.round((totalDist / DRONE_PARAMS.RANGE_KM) * 100)

  // HDOP + GNSS quality for the area
  const hdop = riskLevel === 'High' ? +(1.2 + Math.random() * 0.8).toFixed(1)
    : riskLevel === 'Medium' ? +(1.8 + Math.random() * 1.2).toFixed(1)
    : +(2.5 + Math.random() * 2.0).toFixed(1)

  // Recommended drone count based on area size
  const recommendedDrones = Math.ceil(searchSize * searchSize / (DRONE_PARAMS.RANGE_KM * DRONE_PARAMS.SWATH_WIDTH_KM))
  
  return {
    eventId: eventData.id,
    eventLocation: location,
    eventType: type,
    riskLevel,
    hub: bestHub,
    hubDistance: Math.round(bestDist),
    pattern,
    waypoints,
    missionStats: {
      totalWaypoints: waypoints.length,
      totalDistanceKm: Math.round(totalDist),
      flightTimeMinutes: flightTime,
      batteryCyclesRequired: Math.ceil(flightTime / DRONE_PARAMS.BATTERY_MINUTES),
      fuelPercent: Math.min(100, fuelRequired),
      recommendedDrones: Math.min(recommendedDrones, bestHub?.drones || 4),
      HDOP: hdop,
      gnssQuality: hdop < 2 ? 'excellent' : hdop < 3 ? 'good' : hdop < 5 ? 'fair' : 'poor',
      searchAreaKm2: Math.round(searchRadius * searchRadius * Math.PI),
    },
    droneSpecs: { ...DRONE_PARAMS },
  }
}

export { DRONE_HUBS, haversine }
