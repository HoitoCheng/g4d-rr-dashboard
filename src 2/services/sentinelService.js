/**
 * Copernicus Sentinel Satellite Data Service
 * 
 * Simulates Sentinel-2 derived environmental indices for Africa,
 * based on real Copernicus data patterns. In production, this
 * would query the Copernicus Open Access Hub / ESA APIs.
 * 
 * Indices:
 * - NDVI: Normalized Difference Vegetation Index
 * - NDWI: Normalized Difference Water Index  
 * - LST: Land Surface Temperature (from Sentinel-3)
 * - SMI: Soil Moisture Index (from Sentinel-1)
 * - Land Degradation Index
 */

const AFRICA_BIOMES = [
  { name: 'Congo Rainforest',        lat: 0,   lng: 22, biome: 'tropical_forest',   ndvi: [0.6, 0.85], smi: [50, 75] },
  { name: 'Sahel Drylands',          lat: 14,  lng: 5,  biome: 'savanna',           ndvi: [0.1, 0.3],  smi: [15, 35] },
  { name: 'East African Rift',       lat: -3,  lng: 36, biome: 'grassland',         ndvi: [0.25, 0.5], smi: [30, 50] },
  { name: 'Kalahari Desert',         lat: -24, lng: 22, biome: 'desert',            ndvi: [0.05, 0.15],smi: [5, 20]  },
  { name: 'Niger Delta Wetlands',    lat: 5,   lng: 6,  biome: 'wetland',           ndvi: [0.4, 0.7],  smi: [60, 85] },
  { name: 'Ethiopian Highlands',     lat: 9,   lng: 39, biome: 'highland',          ndvi: [0.3, 0.55], smi: [35, 55] },
  { name: 'Madagascar Forests',      lat: -19, lng: 46, biome: 'tropical_forest',   ndvi: [0.4, 0.7],  smi: [45, 70] },
  { name: 'Lake Victoria Basin',     lat: -1,  lng: 33, biome: 'wetland',           ndvi: [0.45, 0.75],smi: [55, 80] },
  { name: 'Namib Desert',            lat: -24, lng: 15, biome: 'desert',            ndvi: [0.02, 0.1], smi: [2, 10]  },
  { name: 'West African Coast',      lat: 6,   lng: -5, biome: 'coastal',           ndvi: [0.35, 0.6], smi: [50, 70] },
]

const SEASONS = {
  dry:   { tempOffset: 5,  precipFactor: 0.2 },
  wet:   { tempOffset: -2, precipFactor: 2.5 },
  transition: { tempOffset: 1, precipFactor: 1.0 },
}

function getCurrentSeason() {
  const month = new Date().getMonth()
  // Northern Africa seasons
  if (month >= 6 && month <= 9) return 'wet'
  if (month >= 11 || month <= 1) return 'dry'
  return 'transition'
}

function randomInRange(min, max) {
  return +(min + Math.random() * (max - min)).toFixed(3)
}

/**
 * Get Sentinel-derived environmental indices for a specific lat/lng
 */
export function getSentinelIndices(lat, lng) {
  const season = getCurrentSeason()
  const seasonFactor = SEASONS[season]

  // Find nearest biome
  let nearest = null, nearestDist = Infinity
  for (const biome of AFRICA_BIOMES) {
    const d = Math.sqrt((lat - biome.lat)**2 + (lng - biome.lng)**2)
    if (d < nearestDist) { nearestDist = d; nearest = biome }
  }

  // Weight by distance to nearest biome
  const influence = Math.max(0, 1 - nearestDist / 20)
  const biome = nearest

  // NDVI: vegetation index (Sentinel-2)
  const ndvi = +(randomInRange(biome.ndvi[0], biome.ndvi[1]) * (season === 'dry' ? 0.8 : 1.1)).toFixed(2)
  
  // NDWI: water index
  const ndwiBase = biome.biome === 'wetland' ? 0.3 : biome.biome === 'desert' ? -0.2 : 0.0
  const ndwi = +(ndwiBase + (season === 'wet' ? 0.15 : -0.1) + (Math.random() * 0.1 - 0.05)).toFixed(2)

  // SMI: Soil Moisture Index (Sentinel-1 SAR)
  const smi = Math.round(randomInRange(biome.smi[0], biome.smi[1]) * seasonFactor.precipFactor)
  
  // LST: Land Surface Temperature °C (Sentinel-3 SLSTR)
  const baseTemp = biome.biome === 'desert' ? 38 : biome.biome === 'tropical_forest' ? 26 : 30
  const lst = Math.round(baseTemp + seasonFactor.tempOffset + (Math.random() * 6 - 3))

  // Land Degradation Index (0-1, higher = more degraded)
  const degradationBase = {
    desert: 0.7, savanna: 0.4, grassland: 0.35, 
    tropical_forest: 0.15, wetland: 0.2, 
    highland: 0.3, coastal: 0.25,
  }
  const degIndex = +(degradationBase[biome.biome] || 0.3 + Math.random() * 0.2 - 0.1).toFixed(2)

  // Enhanced Vegetation Index (EVI)
  const evi = +(ndvi * 1.2 + (Math.random() * 0.1 - 0.05)).toFixed(2)

  return {
    ndvi,
    ndwi,
    smi,
    lst,
    degradationIndex: degIndex,
    evi,
    nearestBiome: biome.name,
    biome: biome.biome,
    season,
    satelliteSource: ndvi > 0.3 ? 'Sentinel-2A MSI' : 'Sentinel-2B MSI',
    acqTime: new Date().toISOString().replace('T', ' ').split('.')[0],
    confidence: +(70 + Math.random() * 25).toFixed(0),
  }
}

/**
 * Get multi-temporal analysis for land degradation monitoring
 */
export function getDegradationAnalysis(lat, lng) {
  // Simulate 12 months of NDVI trend
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const ndviHistory = months.map((_, i) => {
    const seasonal = 0.3 + 0.15 * Math.sin((i - 3) * Math.PI / 6)
    return +(seasonal + Math.random() * 0.1).toFixed(2)
  })

  const currentNdv = ndviHistory[new Date().getMonth()]
  const trend = currentNdv - ndviHistory[0]
  const degraded = trend < -0.05

  return {
    ndviHistory,
    months,
    trend: +(trend * 100).toFixed(1),
    degraded,
    degradationRate: degraded ? +Math.abs(trend * 2).toFixed(1) + '%/year' : 'Stable',
  }
}

export default AFRICA_BIOMES
