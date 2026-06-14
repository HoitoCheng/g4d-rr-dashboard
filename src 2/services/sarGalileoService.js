/**
 * Galileo Search and Rescue (SAR) Service
 * 
 * Galileo is the ONLY GNSS constellation that carries a dedicated
 * Search and Rescue payload (SAR/Galileo), part of the international
 * Cospas-Sarsat program. This service simulates:
 * 
 * - SAR beacon detection and localization
 * - Galileo SAR coverage over Africa
 * - Return Link Service (RLS) acknowledgement
 * - Rescue coordination with drone/GNSS waypoints
 */

const SAR_BEACONS = [
  { id: 'SAR-001', name: 'EPIRB-LLoyds-4472',  type: 'EPIRB',   lat: -19.8, lng: 34.5,  status: 'active',    distress: 'flood_stranded',   people: 23,  timeToRescue: 45,  signalStrength: 0.87 },
  { id: 'SAR-002', name: 'PLB-ACR-3281',        type: 'PLB',     lat: -4.3,  lng: 15.1,  status: 'active',    distress: 'flood_rooftop',    people: 12,  timeToRescue: 30,  signalStrength: 0.92 },
  { id: 'SAR-003', name: 'EPIRB-McMurdo-5619',  type: 'EPIRB',   lat: 14.2,  lng: 4.8,   status: 'active',    distress: 'drought_medical',  people: 45,  timeToRescue: 120, signalStrength: 0.64 },
  { id: 'SAR-004', name: 'PLB-OceanSignal-7732',type: 'PLB',     lat: -1.2,  lng: 35.9,  status: 'active',    distress: 'wildfire_trapped', people: 8,   timeToRescue: 55,  signalStrength: 0.78 },
  { id: 'SAR-005', name: 'ELT-Kannad-2291',     type: 'ELT',     lat: 5.5,   lng: -0.3,  status: 'monitoring', distress: 'vessel_distress',  people: 15,  timeToRescue: 90,  signalStrength: 0.45 },
  { id: 'SAR-006', name: 'PLB-Garmin-8843',     type: 'PLB',     lat: 9.0,   lng: 38.5,  status: 'active',    distress: 'flood_stranded',   people: 6,   timeToRescue: 65,  signalStrength: 0.71 },
  { id: 'SAR-007', name: 'EPIRB-Jotron-1156',   type: 'EPIRB',   lat: -25.9, lng: 32.5,  status: 'resolved',  distress: 'flood_rescued',    people: 0,   timeToRescue: 0,   signalStrength: 0 },
  { id: 'SAR-008', name: 'PLB-ResQLink-6624',   type: 'PLB',     lat: 6.4,   lng: 3.4,   status: 'active',    distress: 'flood_stranded',   people: 18,  timeToRescue: 40,  signalStrength: 0.83 },
  { id: 'SAR-009', name: 'ELT-Artex-3947',      type: 'ELT',     lat: -17.8, lng: 36.3,  status: 'monitoring', distress: 'aircraft_down',    people: 4,   timeToRescue: 180, signalStrength: 0.35 },
  { id: 'SAR-010', name: 'EPIRB-Emergency-5518',type: 'EPIRB',   lat: 12.0,  lng: -5.5,  status: 'resolved',  distress: 'drought_resupplied',people: 0,   timeToRescue: 0,   signalStrength: 0 },
]

const GALILEO_SAR_SATELLITES = [
  { name: 'GSAT0103', plane: 1, longitude: 12.5,  coverage: 'west_africa',    status: 'operational' },
  { name: 'GSAT0107', plane: 1, longitude: 35.0,  coverage: 'east_africa',    status: 'operational' },
  { name: 'GSAT0204', plane: 2, longitude: 18.0,  coverage: 'central_africa', status: 'operational' },
  { name: 'GSAT0208', plane: 2, longitude: 42.0,  coverage: 'horn_africa',    status: 'operational' },
  { name: 'GSAT0302', plane: 3, longitude: 5.0,   coverage: 'west_africa',    status: 'operational' },
  { name: 'GSAT0306', plane: 3, longitude: 28.0,  coverage: 'central_africa', status: 'maintenance' },
]

const RESCUE_ASSETS = [
  { name: 'UNHCR Rescue Team Alpha',   hub: 'Nairobi Hub',      lat: -1.2921, lng: 36.8219,  assets: '4 boats, 2 drones',    range_km: 150, status: 'deployed' },
  { name: 'Red Cross Flood Response',  hub: 'Kinshasa Hub',     lat: -4.4419, lng: 15.2663,  assets: '3 boats, 1 helicopter', range_km: 200, status: 'deployed' },
  { name: 'WFP Relief Convoy',         hub: 'Accra Hub',        lat: 5.6037,  lng: -0.1870,  assets: '5 trucks, 2 drones',    range_km: 300, status: 'deployed' },
  { name: 'MSF Medical Team',          hub: 'Addis Ababa Hub',  lat: 9.0240,  lng: 38.7469,  assets: '2 ambulances, 1 drone', range_km: 100, status: 'standby' },
  { name: 'UNDAC Assessment Team',     hub: 'Maputo Hub',       lat: -25.9692,lng: 32.5732,  assets: '1 helicopter, 2 boats', range_km: 250, status: 'standby' },
]

/**
 * Get active SAR beacon data for current disasters
 */
export function getSarBeacons() {
  const active = SAR_BEACONS.filter(b => b.status === 'active')
  const monitoring = SAR_BEACONS.filter(b => b.status === 'monitoring')
  const resolved = SAR_BEACONS.filter(b => b.status === 'resolved')
  
  // Coverage: which Galileo SAR satellites can hear these beacons
  const coverage = active.map(beacon => {
    const visibleSats = GALILEO_SAR_SATELLITES.filter(s => s.status === 'operational')
    return { beaconId: beacon.id, satellitesVisible: visibleSats.length, retransmitted: visibleSats.length >= 2 }
  })

  return {
    beacons: SAR_BEACONS,
    active,
    monitoring,
    resolved,
    coverage,
    totalPeopleAtRisk: active.reduce((s, b) => s + b.people, 0),
    activeCount: active.length,
    satellitesWithSAR: GALILEO_SAR_SATELLITES.filter(s => s.status === 'operational').length,
    timestamp: new Date().toISOString(),
  }
}

/**
 * Get Galileo SAR coverage over Africa
 */
export function getSarCoverage() {
  const operational = GALILEO_SAR_SATELLITES.filter(s => s.status === 'operational')
  const coverageZones = [
    { region: 'West Africa',      lat: 8,  lng: -5,  radius_km: 2500,  satellites: operational.filter(s => s.coverage === 'west_africa').length },
    { region: 'Central Africa',   lat: 0,  lng: 20,  radius_km: 2500,  satellites: operational.filter(s => s.coverage === 'central_africa').length },
    { region: 'East Africa',      lat: -2, lng: 35,  radius_km: 2500,  satellites: operational.filter(s => s.coverage === 'east_africa').length },
    { region: 'Southern Africa',  lat: -22,lng: 25,  radius_km: 2500,  satellites: 2 },
  ]
  return { coverageZones, operational, totalOperational: operational.length }
}

/**
 * Get rescue coordination recommendations
 */
export function getRescuePlan() {
  const active = SAR_BEACONS.filter(b => b.status === 'active')
  const plans = active.map(beacon => {
    // Find nearest rescue asset
    let bestAsset = null, bestDist = Infinity
    for (const asset of RESCUE_ASSETS) {
      const d = Math.sqrt((beacon.lat - asset.lat)**2 + (beacon.lng - asset.lng)**2)
      if (d < bestDist) { bestDist = d; bestAsset = asset }
    }
    return {
      beaconId: beacon.id,
      people: beacon.people,
      nearestAsset: bestAsset?.name || 'Unassigned',
      assetHub: bestAsset?.hub || 'Unknown',
      estimatedArrival: Math.round(beacon.timeToRescue * (0.7 + Math.random() * 0.6)),
      priority: beacon.people > 20 ? 'CRITICAL' : beacon.people > 10 ? 'HIGH' : 'MEDIUM',
    }
  })

  return {
    plans: plans.sort((a, b) => b.people - a.people),
    totalPeople: active.reduce((s, b) => s + b.people, 0),
    assetsDeployed: RESCUE_ASSETS.filter(a => a.status === 'deployed').length,
    assetsStandby: RESCUE_ASSETS.filter(a => a.status === 'standby').length,
    timestamp: new Date().toISOString(),
  }
}

/**
 * Sentinel-1 InSAR ground deformation monitoring
 * Uses GNSS ground control points to calibrate satellite radar interferometry
 */
export function getGnssDeformationStations() {
  const STATIONS = [
    { id: 'NAMR', name: 'Namibe',        lat: -15.2, lng: 12.2,   velocity: -3.2,  trend: 'subsidence', hazard: 'coastal_erosion' },
    { id: 'NAI1', name: 'Nairobi',       lat: -1.28, lng: 36.82,  velocity: 0.8,   trend: 'stable',     hazard: 'none' },
    { id: 'ADIS', name: 'Addis Ababa',   lat: 9.02,  lng: 38.75,  velocity: 2.1,   trend: 'uplift',     hazard: 'volcanic' },
    { id: 'KINS', name: 'Kinshasa',      lat: -4.44, lng: 15.27,  velocity: -1.5,  trend: 'subsidence', hazard: 'flooding' },
    { id: 'CARI', name: 'Cairo',         lat: 30.04, lng: 31.24,  velocity: -4.8,  trend: 'subsidence', hazard: 'groundwater' },
    { id: 'JOBU', name: 'Johannesburg',  lat: -26.2, lng: 28.05,  velocity: 0.3,   trend: 'stable',     hazard: 'none' },
    { id: 'LAGO', name: 'Lagos',         lat: 6.52,  lng: 3.38,   velocity: -5.5,  trend: 'subsidence', hazard: 'coastal_erosion' },
    { id: 'RABT', name: 'Rabat',         lat: 34.0,  lng: -6.84,  velocity: -1.2,  trend: 'subsidence', hazard: 'seismic' },
    { id: 'ACCR', name: 'Accra',         lat: 5.6,   lng: -0.19,  velocity: -3.8,  trend: 'subsidence', hazard: 'coastal_erosion' },
    { id: 'DARE', name: 'Dar es Salaam', lat: -6.82, lng: 39.27,  velocity: -2.0,  trend: 'subsidence', hazard: 'flooding' },
    { id: 'ABUJ', name: 'Abuja',         lat: 9.08,  lng: 7.40,   velocity: 0.5,   trend: 'stable',     hazard: 'none' },
    { id: 'LUAN', name: 'Luanda',        lat: -8.84, lng: 13.23,  velocity: -2.7,  trend: 'subsidence', hazard: 'coastal_erosion' },
    { id: 'MOGD', name: 'Mogadishu',    lat: 2.05,  lng: 45.32,  velocity: -1.1,  trend: 'subsidence', hazard: 'flooding' },
    { id: 'HAR1', name: 'Harare',        lat: -17.83,lng: 31.05,  velocity: 0.1,   trend: 'stable',     hazard: 'none' },
    { id: 'KAMP', name: 'Kampala',       lat: 0.31,  lng: 32.58,  velocity: -0.8,  trend: 'subsidence', hazard: 'flooding' },
  ]

  const atRisk = STATIONS.filter(s => s.hazard !== 'none' && Math.abs(s.velocity) > 2)

  return { stations: STATIONS, atRisk, totalStations: STATIONS.length }
}

export { SAR_BEACONS, RESCUE_ASSETS }
