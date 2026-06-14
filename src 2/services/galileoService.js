/**
 * Galileo GNSS Satellite Service
 * 
 * Simulates Galileo satellite positions over Africa using simplified
 * orbital mechanics based on real Galileo constellation parameters:
 * - 28 operational satellites (FOC + IOV)
 * - 3 orbital planes at 56° inclination
 * - MEO at ~23,222 km altitude
 * - Walker 24/3/1 constellation
 */

// Galileo constellation parameters
const GALILEO = {
  ORBITAL_PLANES: 3,
  SATELLITES_PER_PLANE: 9,
  ALTITUDE_KM: 23222,
  INCLINATION: 56,  // degrees
  PERIOD_MINUTES: 840,  // ~14 hours
  EARTH_RADIUS: 6371,
  PHASE_OFFSET: 120,  // degrees between planes
}

const SATELLITE_NAMES = [
  'GSAT0101','GSAT0102','GSAT0103','GSAT0104','GSAT0105','GSAT0106','GSAT0107','GSAT0108','GSAT0109',
  'GSAT0201','GSAT0202','GSAT0203','GSAT0204','GSAT0205','GSAT0206','GSAT0207','GSAT0208','GSAT0209',
  'GSAT0301','GSAT0302','GSAT0303','GSAT0304','GSAT0305','GSAT0306','GSAT0307','GSAT0308','GSAT0309',
]

function degreesToRadians(deg) { return deg * Math.PI / 180 }
function radiansToDegrees(rad) { return rad * 180 / Math.PI }

/**
 * Calculate satellite position at a given time using simplified orbital model
 * Returns { lat, lng, elevation, prn, plane, position }
 */
function calcSatellitePosition(satIndex, timestamp) {
  const plane = Math.floor(satIndex / GALILEO.SATELLITES_PER_PLANE)
  const posInPlane = satIndex % GALILEO.SATELLITES_PER_PLANE
  
  // Time-based position
  const t = timestamp / 1000
  const meanMotion = 2 * Math.PI / (GALILEO.PERIOD_MINUTES * 60)
  const phase = (posInPlane / GALILEO.SATELLITES_PER_PLANE) * 2 * Math.PI
  const planePhase = plane * degreesToRadians(GALILEO.PHASE_OFFSET)
  
  // Mean anomaly (position in orbit)
  const M = (meanMotion * t + phase + planePhase) % (2 * Math.PI)
  
  // Simplified Kepler: assume circular orbit for demonstration
  const trueAnomaly = M
  
  // Position in orbital plane (radial distance)
  const r = GALILEO.EARTH_RADIUS + GALILEO.ALTITUDE_KM
  
  // Convert to geocentric coordinates
  const incl = degreesToRadians(GALILEO.INCLINATION)
  const raan = plane * degreesToRadians(120) + degreesToRadians(t * 0.0042) // slight RAAN drift
  
  // Position in orbital frame
  const xOrb = r * Math.cos(trueAnomaly)
  const yOrb = r * Math.sin(trueAnomaly)
  
  // Rotate to Earth-centered frame
  const cosOmega = Math.cos(raan), sinOmega = Math.sin(raan)
  const cosI = Math.cos(incl), sinI = Math.sin(incl)
  
  const x = xOrb * cosOmega - yOrb * cosI * sinOmega
  const y = xOrb * sinOmega + yOrb * cosI * cosOmega
  const z = yOrb * sinI
  
  // Convert to lat/lng
  const satLat = radiansToDegrees(Math.atan2(z, Math.sqrt(x*x + y*y)))
  const satLng = radiansToDegrees(Math.atan2(y, x))
  
  // Determine if visible from Africa (rough: within 60° of center of Africa)
  const africaCenter = { lat: 8, lng: 22 }
  const dLat = degreesToRadians(satLat - africaCenter.lat)
  const dLng = degreesToRadians(satLng - africaCenter.lng)
  const a = Math.sin(dLat/2)**2 + Math.cos(degreesToRadians(africaCenter.lat)) * 
            Math.cos(degreesToRadians(satLat)) * Math.sin(dLng/2)**2
  const angularDist = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  const groundDistance = angularDist * GALILEO.EARTH_RADIUS
  
  // Elevation angle (simplified)
  const elevation = Math.max(5, 90 - radiansToDegrees(angularDist) * 0.85)
  
  // Signal quality based on elevation
  const signalQuality = elevation > 60 ? 'strong' : elevation > 25 ? 'good' : 'weak'
  
  return {
    prn: satIndex + 1,
    name: SATELLITE_NAMES[satIndex] || `GSAT${String(satIndex + 1).padStart(4, '0')}`,
    plane: plane + 1,
    lat: +satLat.toFixed(3),
    lng: +satLng.toFixed(3),
    altitude: GALILEO.ALTITUDE_KM,
    elevation: Math.round(elevation),
    signalQuality,
    groundDistance: Math.round(groundDistance),
    visible: elevation > 10,
    health: Math.random() > 0.05 ? 'operational' : 'maintenance',  // 95% operational
    timestamp: new Date(timestamp).toISOString(),
  }
}

/**
 * Get all Galileo satellite positions for current time
 */
export function getGalileoConstellation(timestamp = Date.now()) {
  const totalSats = GALILEO.ORBITAL_PLANES * GALILEO.SATELLITES_PER_PLANE
  const satellites = []
  
  for (let i = 0; i < totalSats; i++) {
    satellites.push(calcSatellitePosition(i, timestamp))
  }
  
  const visible = satellites.filter(s => s.visible)
  const operational = satellites.filter(s => s.health === 'operational')
  
  return {
    satellites,
    total: satellites.length,
    visible: visible.length,
    operational: operational.length,
    timestamp: new Date(timestamp).toISOString(),
  }
}

/**
 * Get GNSS coverage quality for a specific location
 */
export function getGnssCoverage(lat, lng, timestamp = Date.now()) {
  const constellation = getGalileoConstellation(timestamp)
  const visible = constellation.satellites.filter(s => s.visible)
  
  // Count satellites above 25° elevation (usable for positioning)
  const usable = visible.filter(s => s.elevation > 25).length
  
  // HDOP-like quality indicator
  let hdop = 99
  if (usable >= 8) hdop = +(1.0 + Math.random() * 0.5).toFixed(1)
  else if (usable >= 5) hdop = +(1.5 + Math.random() * 1.0).toFixed(1)
  else if (usable >= 3) hdop = +(2.5 + Math.random() * 2.0).toFixed(1)
  else hdop = +(5.0 + Math.random() * 5.0).toFixed(1)
  
  return {
    satellitesVisible: visible.length,
    satellitesUsable: usable,
    hdop,
    coverage: usable >= 6 ? 'excellent' : usable >= 4 ? 'good' : usable >= 2 ? 'fair' : 'poor',
    timestamp: new Date(timestamp).toISOString(),
    lat, lng,
  }
}

export default GALILEO
