import { useEffect, useMemo } from 'react'
import { useMap, Circle, Polyline, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import { DRONE_HUBS, findNearestHub, haversineKm } from './DroneResponsePanel'

const hubIcon = L.divIcon({
  className: '',
  html: '<div style="width:24px;height:24px;border-radius:50%;background:rgba(34,197,94,0.15);border:2px solid #22C55E;display:flex;align-items:center;justify-content:center;"><div style="width:10px;height:10px;border-radius:50%;background:#22C55E;box-shadow:0 0 8px rgba(34,197,94,0.5);"></div></div>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
})

export default function DroneRouteLayer({ data, t }) {
  // For each high/medium risk event, draw route from nearest hub
  const routes = useMemo(() => {
    if (!data || data.length === 0) return []
    const targets = data.filter(d => d.riskLevel === 'High' || d.riskLevel === 'Medium').slice(0, 10)
    return targets.map(d => {
      const { hub, distance } = findNearestHub(d.lat, d.lng)
      return { event: d, hub, distance }
    })
  }, [data])

  return (
    <>
      {/* Drone hub markers */}
      {DRONE_HUBS.map(h => (
        <Marker key={h.name} position={[h.lat, h.lng]} icon={hubIcon}>
          <Popup>
            <div style={{ fontFamily:'-apple-system,BlinkMacSystemFont,Inter,sans-serif', minWidth:160 }}>
              <div style={{ fontSize:13, fontWeight:700, color:'#0F172A' }}>🚁 {h.name}</div>
              <div style={{ fontSize:10, color:'#64748B' }}>{h.region}</div>
              <div style={{ borderTop:'1px solid #E2E8F0', paddingTop:4, marginTop:4, fontSize:10, color:'#94A3B8' }}>
                Active drones: <strong style={{ color:'#0F172A' }}>{h.drones}</strong><br />
                Coverage range: <strong style={{ color:'#0F172A' }}>200km</strong>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Drone range circles (200km) for hubs that have active missions */}
      {DRONE_HUBS.map(h => (
        <Circle key={`range-${h.name}`} center={[h.lat, h.lng]}
          radius={200000}
          pathOptions={{ color:'#22C55E', fillColor:'#22C55E', fillOpacity:0.02, weight:1, opacity:0.12, dashArray:'6, 8' }}
        />
      ))}

      {/* Route lines from hub to disaster zones */}
      {routes.map((r, i) => (
        <Polyline key={`route-${i}`}
          positions={[[r.hub.lat, r.hub.lng], [r.event.lat, r.event.lng]]}
          pathOptions={{
            color: r.event.riskLevel === 'High' ? '#EF4444' : '#F97316',
            weight: r.event.riskLevel === 'High' ? 2 : 1,
            opacity: 0.25,
            dashArray: '5, 8',
          }}
        />
      ))}
    </>
  )
}
