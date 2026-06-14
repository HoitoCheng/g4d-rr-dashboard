// Open-Meteo API — free, no API key required
const BASE = 'https://api.open-meteo.com/v1/forecast'

const PARAMS = [
  'temperature_2m',
  'relative_humidity_2m',
  'precipitation',
  'soil_moisture_0_to_7cm',
  'soil_moisture_7_to_28cm',
].join(',')

// Estimate NDVI from temp/precip pattern (rough biophysical proxy)
function estimateNdvi(temp, precip, humidity) {
  // Higher precip + moderate temp → more vegetation
  if (precip > 5) return +(0.45 + Math.random() * 0.2).toFixed(2)
  if (precip > 1) return +(0.25 + Math.random() * 0.25).toFixed(2)
  // Hot + dry → low NDVI
  if (temp > 30) return +(0.08 + Math.random() * 0.12).toFixed(2)
  if (temp > 22) return +(0.15 + Math.random() * 0.15).toFixed(2)
  return +(0.20 + Math.random() * 0.20).toFixed(2)
}

// Composite environmental health index
function calcEnvIndex(soilMoisture, temp, precip, ndvi) {
  let score = 0
  // Soil moisture: 30-70% is ideal
  score += soilMoisture > 20 && soilMoisture < 70 ? 30 : soilMoisture < 10 ? 5 : 15
  // Temperature: <25°C is good
  score += temp < 25 ? 30 : temp < 32 ? 20 : 10
  // Precipitation: some is good
  score += precip > 0.5 && precip < 10 ? 20 : precip > 10 ? 10 : 8
  // NDVI proxy
  score += ndvi > 0.4 ? 20 : ndvi > 0.2 ? 12 : 5
  return Math.round(score)
}

function calcWaterStress(soilMoisture, temp, precip) {
  let stress = 20
  if (soilMoisture < 15) stress += 40
  else if (soilMoisture < 25) stress += 25
  else if (soilMoisture > 60) stress += 10 // waterlogged
  if (temp > 30) stress += 20
  else if (temp > 25) stress += 10
  if (precip < 0.5) stress += 15
  return Math.min(100, stress)
}

function calcLandDegradation(envIndex) {
  if (envIndex < 25) return 'Critical'
  if (envIndex < 40) return 'Severe'
  if (envIndex < 60) return 'Moderate'
  return 'Low'
}

export async function fetchEnvironmentalMetrics(lat, lng) {
  const url = `${BASE}?latitude=${lat}&longitude=${lng}&current=${PARAMS}`

  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Open-Meteo error: ${res.status}`)
    const data = await res.json()
    const cur = data.current

    if (!cur) throw new Error('No current data')

    const temp = cur.temperature_2m ?? 25
    const humidity = cur.relative_humidity_2m ?? 50
    const precip = cur.precipitation ?? 0
    // Soil moisture is in m³/m³ (0-1), convert to percentage
    const sm0 = (cur.soil_moisture_0_to_7cm ?? 0.2) * 100
    const sm7 = (cur.soil_moisture_7_to_28cm ?? 0.2) * 100
    const soilMoisture = Math.round((sm0 + sm7) / 2)

    const ndvi = estimateNdvi(temp, precip, humidity)
    const envIndex = calcEnvIndex(soilMoisture, temp, precip, ndvi)
    const waterStress = calcWaterStress(soilMoisture, temp, precip)
    const landDegradation = calcLandDegradation(envIndex)

    return {
      envIndex,
      ndvi,
      soilMoisture,
      waterStress,
      landDegradation,
      temperature: Math.round(temp * 10) / 10,
      precipitation: Math.round(precip * 10) / 10,
      humidity: Math.round(humidity),
      source: 'Open-Meteo',
    }
  } catch (err) {
    // Return null and let caller decide fallback
    return null
  }
}

// Batch fetch for multiple locations (rate-limited to avoid 429)
export async function batchFetchEnvironmental(coords) {
  const results = []
  // Process in batches of 5 with 300ms delay between batches
  for (let i = 0; i < coords.length; i += 5) {
    const batch = coords.slice(i, i + 5)
    const batchResults = await Promise.allSettled(
      batch.map(({ id, lat, lng }) =>
        fetchEnvironmentalMetrics(lat, lng).then(env => ({ id, env }))
      )
    )
    for (const result of batchResults) {
      if (result.status === 'fulfilled' && result.value.env) {
        results.push(result.value)
      }
    }
    if (i + 5 < coords.length) {
      await new Promise(r => setTimeout(r, 300))
    }
  }
  return results
}
