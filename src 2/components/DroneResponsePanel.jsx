import { useMemo } from 'react'
import { DroneIcon, TargetIcon, AlertIcon } from '../constants/tokens'

const DRONE_HUBS = [
  { name: 'Nairobi Hub',     lat: -1.2921, lng: 36.8219, region: 'East Africa',       drones: 12 },
  { name: 'Accra Hub',       lat: 5.6037,  lng: -0.1870, region: 'West Africa',       drones: 8  },
  { name: 'Johannesburg Hub',lat: -26.2041,lng: 28.0473, region: 'Southern Africa',   drones: 10 },
  { name: 'Addis Ababa Hub', lat: 9.0240,  lng: 38.7469, region: 'Horn of Africa',    drones: 6  },
]

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)))
}

function findNearestHub(lat, lng) {
  let best = null, bestDist = Infinity
  for (const hub of DRONE_HUBS) {
    const dist = haversineKm(lat, lng, hub.lat, hub.lng)
    if (dist < bestDist) { bestDist = dist; best = hub }
  }
  return { hub: best, distance: bestDist }
}

function flightTime(distance) {
  const min = Math.round(distance / 60 * 60)
  if (min < 60) return `${min}min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m > 0 ? `${h}h${m}m` : `${h}h`
}

function priorityLabel(priority) {
  if (priority <= 3) return { label: 'EMERGENCY', color: '#EF4444' }
  if (priority <= 6) return { label: 'URGENT',    color: '#F97316' }
  return { label: 'ROUTINE',   color: '#22C55E' }
}

export default function DroneResponsePanel({ data, t, onClose, style: styleProp }) {
  const droneData = useMemo(() => {
    if (!data || data.length === 0) return null
    const deployments = data.map((d, i) => {
      const { hub, distance } = findNearestHub(d.lat, d.lng)
      const priority = d.riskLevel === 'High' ? Math.min(i % 5 + 1, 4)
        : d.riskLevel === 'Medium' ? (i % 3 + 4) : (i % 3 + 6)
      return {
        ...d, nearestHub: hub.name, hubRegion: hub.region,
        distance, flightTime: flightTime(distance),
        priority, priorityInfo: priorityLabel(priority),
      }
    })
    const sorted = [...deployments].sort((a, b) => a.priority - b.priority)
    const avgDistance = Math.round(deployments.reduce((s, d) => s + d.distance, 0) / deployments.length)
    return { deployments, sorted, highPriorityCount: deployments.filter(d => d.priority <= 4).length, avgDistance, total: deployments.length }
  }, [data])

  if (!droneData || droneData.total === 0) return null

  return (
    <div style={{
      position:'absolute', bottom: 44, left: 295, zIndex: 1000, ...(styleProp || {}),
      color: '#fff',
      padding: '12px 16px', borderRadius: 4, minWidth: 220,
      background: 'rgba(18,22,36,0.7)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      border: '1px solid rgba(141,141,141,0.2)',
      fontSize: 10, lineHeight: 1.6,
      maxHeight: 250, overflowY: 'auto',
    }}>
      <div style={{ fontWeight: 500, marginBottom: 6, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div style={{ display:'flex', alignItems:'center', gap:3 }}>
          <DroneIcon size={12} />
          <span style={{ fontSize:11 }}>Drone Response Plan</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:4 }}>
          <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10, display:'flex', alignItems:'center', gap:2 }}>
            <AlertIcon size={9} />
            {droneData.highPriorityCount} urgent
          </span>
          {onClose && <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color: 'rgba(255,255,255,0.4)', fontSize: 13, padding: '0 0 0 4px', lineHeight: 1 }}>✕</button>}
        </div>
      </div>

      <div style={{ display:'flex', gap: 8, marginBottom: 6, fontSize: 10 }}>
        <span style={{ color: 'rgba(255,255,255,0.4)' }}>Avg dist: <strong style={{ color: 'rgba(255,255,255,0.65)', fontWeight:500 }}>{droneData.avgDistance}km</strong></span>
        <span style={{ color: 'rgba(255,255,255,0.4)' }}>Hubs: <strong style={{ color: 'rgba(255,255,255,0.65)', fontWeight:500 }}>4 active</strong></span>
      </div>

      <div style={{ borderTop: '1px solid rgba(141,141,141,0.15)', paddingTop: 5 }}>
        {droneData.sorted.slice(0, 8).map(d => (
          <div key={d.id} style={{
            display:'flex', alignItems:'center', gap: 6,
            padding: '3px 0',
          }}>
            <div style={{ width:6, height:6, borderRadius:'50%', flexShrink:0, background: d.priorityInfo.color, boxShadow: `0 0 6px ${d.priorityInfo.color}` }} />
            <div style={{ flex:1, minWidth:0, fontSize:9, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', color: '#fff' }}>
              {d.location.split(',')[0]}
            </div>
            <span style={{ color: 'rgba(255,255,255,0.4)', fontSize:8, flexShrink:0 }}>{d.distance}km</span>
            <span style={{ color: 'rgba(255,255,255,0.4)', fontSize:8, flexShrink:0 }}>{d.flightTime}</span>
            <span style={{ fontSize:7, fontWeight:500, padding:'1px 4px', borderRadius:2, background:`${d.priorityInfo.color}15`, color: d.priorityInfo.color, flexShrink:0 }}>
              {d.priorityInfo.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export { DRONE_HUBS, findNearestHub, haversineKm }
