const EONET_API = 'https://eonet.gsfc.nasa.gov/api/v3/events'

const CATEGORY_MAP = {
  'floods':        'Flood',
  'severe storms': 'Flood',
  'wildfires':     'Wildfire',
  'drought':       'Drought',
  'volcanoes':     'Wildfire',
  'landslides':    'Flood',
  'earthquakes':   'Flood',
  'sea and lake ice': 'Flood',
  'temperature extremes': 'Drought',
  'snow':          'Flood',
  'water color':   'Flood',
}

function inferRiskLevel(event) {
  const catIds = event.categories?.map(c => c.id) || []
  const hasActive = event.geometry?.some(g => !g.date || new Date(g.date) > new Date(Date.now() - 86400000 * 7))
  if (event.status === 'closed') return 'Low'
  if (catIds.includes('wildfires') || catIds.includes('floods'))
    return hasActive ? 'High' : 'Medium'
  if (catIds.includes('drought'))
    return hasActive ? 'Medium' : 'Low'
  return hasActive ? 'Medium' : 'Low'
}

// Generate synthetic environmental metrics based on event type and risk
function genEnvMetrics(type, risk) {
  let base = risk === 'High' ? 20 : risk === 'Medium' ? 40 : 60
  // Adjust by disaster type
  if (type === 'Drought') base -= 10
  else if (type === 'Flood') base += 5
  else if (type === 'Wildfire') base -= 5
  const envIndex = Math.max(5, Math.min(95, base + Math.round(Math.random() * 20 - 10)))

  // NDVI: lower for drought/wildfire, higher for flood
  let ndvi = type === 'Drought' ? 0.15 : type === 'Wildfire' ? 0.20 : 0.40
  ndvi = Math.max(0.05, Math.min(0.75, ndvi + (Math.random() * 0.2 - 0.1)))
  ndvi = Math.round(ndvi * 100) / 100

  const soilMoisture = type === 'Drought' ? Math.round(15 + Math.random() * 20)
    : type === 'Wildfire' ? Math.round(18 + Math.random() * 18)
    : Math.round(45 + Math.random() * 35)

  const waterStress = type === 'Drought' ? Math.round(65 + Math.random() * 30)
    : type === 'Wildfire' ? Math.round(50 + Math.random() * 30)
    : Math.round(35 + Math.random() * 40)

  const degLevels = ['Low', 'Moderate', 'Severe', 'Critical']
  const degIdx = envIndex < 25 ? 3 : envIndex < 40 ? 2 : envIndex < 60 ? 1 : 0
  const landDegradation = degLevels[degIdx]

  return { envIndex, ndvi, soilMoisture, waterStress, landDegradation }
}

function getCategoryName(categories) {
  const match = categories?.find(c => CATEGORY_MAP[c.id] !== undefined)
  return match ? (match.title || match.id) : (categories?.[0]?.title || 'Natural Event')
}

export async function fetchEonetEvents(daysBack = 90) {
  // Try a few date windows to find working data
  const attempts = [
    `?status=all&limit=500`,
  ]

  for (const query of attempts) {
    const url = `${EONET_API}${query}`
    try {
      const res = await fetch(url)
      if (!res.ok) continue
      const data = await res.json()
      if (!data.events || !Array.isArray(data.events)) continue

      const mapped = []
      for (const event of data.events) {
        const disasterType = CATEGORY_MAP[event.categories?.[0]?.id]
        if (!disasterType) continue

        for (const geo of event.geometry || []) {
          const coords = geo.coordinates
          if (!coords || coords.length < 2) continue
          const [lng, lat] = coords
          if (lat < -40 || lat > 40 || lng < -20 || lng > 55) continue

          const eventDate = geo.date ? new Date(geo.date) : new Date(event.created || Date.now())
          const daysAgo = Math.round((Date.now() - eventDate.getTime()) / 86400000)
          const risk = inferRiskLevel(event)
          const env = genEnvMetrics(disasterType, risk)

          mapped.push({
            id: `eonet-${event.id}-${mapped.length}`,
            lat: +lat.toFixed(4),
            lng: +lng.toFixed(4),
            type: disasterType,
            riskLevel: risk,
            location: event.title || getCategoryName(event.categories),
            source: 'NASA EONET',
            eventDate: eventDate.toISOString().split('T')[0],
            daysAgo,
            status: event.status,
            description: event.description || '',
            categories: event.categories?.map(c => c.title || c.id).join(', ') || '',
            ...env,
          })
        }
      }

      const result = mapped.sort((a, b) => a.daysAgo - b.daysAgo).slice(0, 80)
      if (result.length > 0) return result
    } catch {
      continue
    }
  }

  // Fallback: return empty
  return []
}
