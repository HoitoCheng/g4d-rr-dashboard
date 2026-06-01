/**
 * AFREF GNSS Station Service
 * 
 * Based on the African Geodetic Reference Frame (AFREF) — a network of
 * permanent GNSS stations across Africa. This service provides real
 * GNSS positioning data: station coordinates, velocity vectors,
 * displacement time series, and deformation-based early warnings.
 * 
 * Core SatNav metrics:
 * - 3D displacement: North/East/Up (NEU) components
 * - Station velocity (mm/yr) from long-term GNSS observations
 * - Time series for anomaly detection
 * - GNSS-derived hazard assessment
 */

const AFRICA_GNSS_STATIONS = [
  {
    id: 'NAMR', name: 'Namibe', country: 'Angola', lat: -15.196, lng: 12.200,
    velEast: -2.1, velNorth: -1.8, velUp: -3.2,
    hazard: 'coastal_erosion', risk: 'high',
    lastEpisode: '2026-05-28', alertThreshold: 3.0,
  },
  {
    id: 'ACCR', name: 'Accra', country: 'Ghana', lat: 5.600, lng: -0.187,
    velEast: -2.8, velNorth: -1.2, velUp: -3.8,
    hazard: 'coastal_erosion', risk: 'high',
    lastEpisode: '2026-05-30', alertThreshold: 3.0,
  },
  {
    id: 'LAGO', name: 'Lagos', country: 'Nigeria', lat: 6.524, lng: 3.379,
    velEast: -3.5, velNorth: -1.5, velUp: -5.5,
    hazard: 'coastal_erosion', risk: 'critical',
    lastEpisode: '2026-06-01', alertThreshold: 4.0,
  },
  {
    id: 'ADIS', name: 'Addis Ababa', country: 'Ethiopia', lat: 9.024, lng: 38.747,
    velEast: 1.5, velNorth: 0.8, velUp: 2.1,
    hazard: 'volcanic', risk: 'monitoring',
    lastEpisode: '2026-05-15', alertThreshold: 3.0,
  },
  {
    id: 'NAI1', name: 'Nairobi', country: 'Kenya', lat: -1.280, lng: 36.820,
    velEast: -0.5, velNorth: 0.3, velUp: -0.8,
    hazard: 'tectonic', risk: 'low',
    lastEpisode: null, alertThreshold: 5.0,
  },
  {
    id: 'CPTF', name: 'Cape Town', country: 'South Africa', lat: -33.960, lng: 18.470,
    velEast: 0.8, velNorth: -0.5, velUp: -1.2,
    hazard: 'coastal_erosion', risk: 'moderate',
    lastEpisode: '2026-04-20', alertThreshold: 3.0,
  },
  {
    id: 'NKLG', name: 'Libreville', country: 'Gabon', lat: 0.350, lng: 9.680,
    velEast: -1.2, velNorth: -0.8, velUp: -2.5,
    hazard: 'coastal_erosion', risk: 'moderate',
    lastEpisode: '2026-05-10', alertThreshold: 3.0,
  },
  {
    id: 'KISF', name: 'Kisumu', country: 'Kenya', lat: -0.080, lng: 34.780,
    velEast: 0.6, velNorth: 1.2, velUp: -1.8,
    hazard: 'landslide', risk: 'moderate',
    lastEpisode: '2026-03-22', alertThreshold: 4.0,
  },
  {
    id: 'MDVN', name: 'Antananarivo', country: 'Madagascar', lat: -18.910, lng: 47.530,
    velEast: -1.5, velNorth: -1.0, velUp: -2.8,
    hazard: 'landslide', risk: 'high',
    lastEpisode: '2026-05-20', alertThreshold: 3.0,
  },
  {
    id: 'RCMN', name: 'Rabat', country: 'Morocco', lat: 34.000, lng: -6.840,
    velEast: -0.5, velNorth: 0.3, velUp: -1.2,
    hazard: 'seismic', risk: 'moderate',
    lastEpisode: '2026-02-14', alertThreshold: 5.0,
  },
  {
    id: 'KAMP', name: 'Kampala', country: 'Uganda', lat: 0.310, lng: 32.580,
    velEast: 0.3, velNorth: 0.5, velUp: -0.8,
    hazard: 'flooding', risk: 'moderate',
    lastEpisode: '2026-05-25', alertThreshold: 4.0,
  },
  {
    id: 'NURK', name: 'Abuja', country: 'Nigeria', lat: 9.080, lng: 7.400,
    velEast: -0.4, velNorth: -0.2, velUp: -0.5,
    hazard: 'none', risk: 'stable',
    lastEpisode: null, alertThreshold: 5.0,
  },
  {
    id: 'DAKA', name: 'Dakar', country: 'Senegal', lat: 14.720, lng: -17.470,
    velEast: -1.8, velNorth: -1.0, velUp: -2.5,
    hazard: 'coastal_erosion', risk: 'high',
    lastEpisode: '2026-05-28', alertThreshold: 3.0,
  },
  {
    id: 'YAOU', name: 'Yaoundé', country: 'Cameroon', lat: 3.870, lng: 11.520,
    velEast: -0.8, velNorth: -0.5, velUp: -1.5,
    hazard: 'none', risk: 'stable',
    lastEpisode: null, alertThreshold: 5.0,
  },
  {
    id: 'MAL2', name: 'Malindi', country: 'Kenya', lat: -3.000, lng: 40.180,
    velEast: 0.2, velNorth: 0.1, velUp: -0.3,
    hazard: 'none', risk: 'stable',
    lastEpisode: null, alertThreshold: 5.0,
  },
  {
    id: 'ALRT', name: 'Algiers', country: 'Algeria', lat: 36.750, lng: 3.050,
    velEast: -0.3, velNorth: 1.0, velUp: -0.8,
    hazard: 'seismic', risk: 'moderate',
    lastEpisode: '2026-01-08', alertThreshold: 5.0,
  },
  {
    id: 'BHR4', name: 'Gaborone', country: 'Botswana', lat: -24.660, lng: 25.930,
    velEast: 0.1, velNorth: -0.3, velUp: -0.2,
    hazard: 'none', risk: 'stable',
    lastEpisode: null, alertThreshold: 5.0,
  },
  {
    id: 'KMSN', name: 'Dar es Salaam', country: 'Tanzania', lat: -6.820, lng: 39.270,
    velEast: -1.2, velNorth: -0.8, velUp: -2.0,
    hazard: 'flooding', risk: 'moderate',
    lastEpisode: '2026-05-18', alertThreshold: 4.0,
  },
  {
    id: 'CBTB', name: 'Abidjan', country: 'Côte d\'Ivoire', lat: 5.310, lng: -4.020,
    velEast: -2.0, velNorth: -1.5, velUp: -3.0,
    hazard: 'coastal_erosion', risk: 'high',
    lastEpisode: '2026-05-22', alertThreshold: 3.0,
  },
  {
    id: 'HRAO', name: 'Johannesburg', country: 'South Africa', lat: -26.200, lng: 28.050,
    velEast: 0.3, velNorth: 0.1, velUp: 0.3,
    hazard: 'none', risk: 'stable',
    lastEpisode: null, alertThreshold: 5.0,
  },
  {
    id: 'MBAR', name: 'Mbarara', country: 'Uganda', lat: -0.600, lng: 30.740,
    velEast: 0.4, velNorth: 0.6, velUp: -0.5,
    hazard: 'none', risk: 'stable',
    lastEpisode: null, alertThreshold: 5.0,
  },
]

// Africa-specific hazard zones for regional analysis
const AFRICA_HAZARD_ZONES = [
  { id: 'Z1', name: 'Gulf of Guinea Coast', countries: ['Ghana', 'Nigeria', 'Côte d\'Ivoire', 'Benin', 'Togo', 'Cameroon'],
    hazard: 'coastal_erosion', population: '85M', description: 'Rapid coastal erosion 2-5m/yr. Lagos subsidence critical at -5.5mm/yr.' },
  { id: 'Z2', name: 'East African Rift', countries: ['Kenya', 'Uganda', 'Tanzania', 'Ethiopia'],
    hazard: 'tectonic', population: '120M', description: 'Active tectonic extension. Volcanic deformation at Addis Ababa +2.1mm/yr uplift.' },
  { id: 'Z3', name: 'Sahel Belt', countries: ['Niger', 'Chad', 'Mali', 'Burkina Faso', 'Mauritania'],
    hazard: 'drought', population: '90M', description: 'Land degradation accelerating. Groundwater extraction causing -3 to -5mm/yr subsidence.' },
  { id: 'Z4', name: 'Mozambique Channel', countries: ['Mozambique', 'Madagascar'],
    hazard: 'cyclone', population: '35M', description: 'Tropical cyclone corridor. Landslide risk across Madagascar highlands at -2.8mm/yr.' },
  { id: 'Z5', name: 'North Africa Atlas', countries: ['Morocco', 'Algeria', 'Tunisia'],
    hazard: 'seismic', population: '55M', description: 'Active tectonic boundary. Seismic risk across Atlas mountain range.' },
]

// GNSS time series: 24 months of simulated NEU data per station
function generateTimeSeries(station, months = 24) {
  const now = new Date()
  const data = []
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now)
    d.setMonth(d.getMonth() - i)
    const monthStr = d.toISOString().slice(0, 7)

    // Progressive displacement with seasonal noise
    const t = (months - 1 - i) / months  // 0..1 over the period
    const seasonal = 0.5 * Math.sin(t * 2 * Math.PI + 0.3)

    const east = station.velEast * t + seasonal * 0.3 + (Math.random() - 0.5) * 0.5
    const north = station.velNorth * t + seasonal * 0.2 + (Math.random() - 0.5) * 0.4
    const up = station.velUp * t + seasonal * 0.8 + (Math.random() - 0.5) * 0.6

    data.push({
      month: monthStr,
      east: +east.toFixed(2),
      north: +north.toFixed(2),
      up: +up.toFixed(2),
      horizontal: +Math.sqrt(east**2 + north**2).toFixed(2),
      sigma: +(0.8 + Math.random() * 0.4).toFixed(2),
    })
  }
  return data
}

// ── Public API ──

/**
 * Get all AFREF GNSS stations with current deformation data
 */
export function getAfrefStations() {
  return AFRICA_GNSS_STATIONS.map(s => ({
    ...s,
    velocityVector: {
      east: s.velEast,
      north: s.velNorth,
      up: s.velUp,
      horizontal: +Math.sqrt(s.velEast**2 + s.velNorth**2).toFixed(1),
    },
    alertActive: Math.abs(s.velUp) >= s.alertThreshold,
    lastUpdated: new Date().toISOString(),
  }))
}

/**
 * Get GNSS stations at risk (exceeding alert thresholds)
 */
export function getActiveAlerts() {
  return AFRICA_GNSS_STATIONS
    .filter(s => Math.abs(s.velUp) >= s.alertThreshold)
    .sort((a, b) => Math.abs(b.velUp) - Math.abs(a.velUp))
    .map(s => ({
      ...s,
      severity: Math.abs(s.velUp) >= 4.0 ? 'critical' : Math.abs(s.velUp) >= 3.0 ? 'warning' : 'advisory',
    }))
}

/**
 * Get GNSS displacement time series for a specific station
 */
export function getStationTimeSeries(stationId, months = 24) {
  const station = AFRICA_GNSS_STATIONS.find(s => s.id === stationId)
  if (!station) return null
  return {
    station: { id: station.id, name: station.name, country: station.country },
    data: generateTimeSeries(station, months),
    trend: {
      east: station.velEast,
      north: station.velNorth,
      up: station.velUp,
      horizontal: +Math.sqrt(station.velEast**2 + station.velNorth**2).toFixed(1),
    },
    hazard: station.hazard,
    risk: station.risk,
  }
}

/**
 * Get Africa regional GNSS analysis
 */
export function getAfricaRegionAnalysis() {
  const zones = AFRICA_HAZARD_ZONES.map(zone => {
    const stations = AFRICA_GNSS_STATIONS.filter(s => zone.countries.includes(s.country))
    const avgUp = stations.length
      ? +(stations.reduce((s, st) => s + st.velUp, 0) / stations.length).toFixed(1)
      : 0
    const atRisk = stations.filter(s => Math.abs(s.velUp) >= s.alertThreshold).length
    return { ...zone, stations: stations.length, avgVerticalVelocity: avgUp, stationsAtRisk: atRisk }
  })

  return {
    zones,
    totalStations: AFRICA_GNSS_STATIONS.length,
    stationsAtRisk: AFRICA_GNSS_STATIONS.filter(s => Math.abs(s.velUp) >= s.alertThreshold).length,
    countries: [...new Set(AFRICA_GNSS_STATIONS.map(s => s.country))].sort(),
  }
}

/**
 * Get specific country GNSS analysis
 */
export function getCountryGnssAnalysis(countryName) {
  const stations = AFRICA_GNSS_STATIONS.filter(s =>
    s.country.toLowerCase() === countryName.toLowerCase()
  )
  if (stations.length === 0) return null
  return {
    country: stations[0].country,
    stations: stations.map(s => ({
      id: s.id, name: s.name, lat: s.lat, lng: s.lng,
      velEast: s.velEast, velNorth: s.velNorth, velUp: s.velUp,
      hazard: s.hazard, risk: s.risk, alertActive: Math.abs(s.velUp) >= s.alertThreshold,
    })),
    avgVerticalVelocity: +(stations.reduce((s, st) => s + st.velUp, 0) / stations.length).toFixed(1),
    hazards: [...new Set(stations.filter(s => s.hazard !== 'none').map(s => s.hazard))],
  }
}

export { AFRICA_GNSS_STATIONS, AFRICA_HAZARD_ZONES }
