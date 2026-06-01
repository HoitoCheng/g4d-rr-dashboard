import { memo, useRef, useEffect } from 'react'
import { Marker, Popup, Circle } from 'react-leaflet'
import L from 'leaflet'
import { riskColors } from '../constants/tokens'
import { findNearestHub } from './DroneResponsePanel'

function envColor(val) {
  return val >= 50 ? '#22C55E' : val >= 25 ? '#EAB308' : '#EF4444'
}

function flightTime(distance) {
  const min = Math.round(distance / 60 * 60)
  if (min < 60) return `${min}min`
  const h = Math.floor(min / 60)
  return h + 'h' + (min % 60 > 0 ? (min % 60) + 'm' : '')
}

// Memoized to avoid re-rendering all markers on every state change
function DisasterMarker({ data, selected }) {
  const markerRef = useRef(null)
  useEffect(() => {
    if (selected && markerRef.current) {
      setTimeout(() => markerRef.current.openPopup(), 500)
    }
  }, [selected])
  const c = riskColors[data.riskLevel] || riskColors.Low
  const hasEnv = data.envIndex !== undefined
  const { hub, distance } = findNearestHub(data.lat, data.lng)

  return (
    <>
      {/* Single subtle circle — removed 2 of 3 */}
      {c.circle && (
        <Circle
          center={[data.lat, data.lng]}
          radius={c.radius}
          pathOptions={{
            color: c.circle,
            fillColor: c.circle,
            fillOpacity: 0.06,
            weight: 1,
            opacity: 0.15,
          }}
        />
      )}
      <Marker
        ref={markerRef}
        position={[data.lat, data.lng]}
        icon={L.divIcon({
          className: '',
          html: `
            <div style="position:relative;width:28px;height:28px">
              <!-- Single ripple — was 3, now 1 -->
              <div class="pulse-ripple" style="position:absolute;top:2px;left:2px;width:24px;height:24px;border-radius:50%;border:2px solid ${c.dot};animation:ripple-expand 3s ease-out infinite;opacity:0;z-index:1;"></div>
              <div style="position:absolute;top:8px;left:8px;width:12px;height:12px;border-radius:50%;background:${c.dot};box-shadow:0 0 8px ${c.dot}88;z-index:2;"></div>
            </div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        })}
      >
        <Popup>
          <div style={{ fontFamily: '-apple-system,BlinkMacSystemFont,Inter,sans-serif', minWidth: 230 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#0F172A', marginBottom: 2, display:'flex', alignItems:'center', gap:6, flexWrap:'wrap' }}>
              {data.type}
              <span style={{ display:'inline-block', padding:'0 8px', borderRadius:999, fontSize:10, fontWeight:600, color:'#fff', background:c.dot }}>
                {data.riskLevel}
              </span>
            </div>
            <div style={{ fontSize: 12, color: '#64748B', marginBottom: 6 }}>{data.location}</div>
            <div style={{ fontSize: 11, color: '#94A3B8', borderTop:'1px solid #E2E8F0', paddingTop:6 }}>
              <div>📍 {data.lat.toFixed(4)}, {data.lng.toFixed(4)}</div>
              {data.eventDate && <div>📅 {data.eventDate}{data.daysAgo !== undefined && ` (${data.daysAgo}d ago)`}</div>}
              {data.source && <div>📡 {data.source}</div>}
              {data.status && <div>🔵 Status: {data.status}</div>}
            </div>

            {/* Drone info */}
            <div style={{ borderTop:'1px solid #E2E8F0', paddingTop:6, marginTop:6 }}>
              <div style={{ fontSize:9, fontWeight:600, color:'#64748B', marginBottom:3 }}>🚁 Drone Response</div>
              <div style={{ fontSize:10 }}>
                <span style={{ color:'#94A3B8' }}>{hub.name}</span>
                <span style={{ color:'#94A3B8' }}> · {distance}km</span>
                <span style={{ color:'#94A3B8' }}> · </span>
                <span style={{ fontWeight:600, color:'#0F172A' }}>{flightTime(distance)}</span>
              </div>
            </div>

            {/* Environmental metrics */}
            {hasEnv && (
              <div style={{ borderTop:'1px solid #E2E8F0', paddingTop:6, marginTop:6 }}>
                <div style={{ fontSize:9, fontWeight:600, color:'#64748B', marginBottom:4 }}>🌱 Environmental Metrics</div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'2px 12px', fontSize:10 }}>
                  <span style={{ color:'#94A3B8' }}>Health Index</span><span style={{ fontWeight:600, color: envColor(data.envIndex) }}>{data.envIndex}/100</span>
                  <span style={{ color:'#94A3B8' }}>NDVI</span><span style={{ fontWeight:600, color: envColor(data.ndvi * 100) }}>{data.ndvi?.toFixed(2)}</span>
                  <span style={{ color:'#94A3B8' }}>Soil Moisture</span><span style={{ fontWeight:600, color: envColor(data.soilMoisture) }}>{data.soilMoisture}%</span>
                  <span style={{ color:'#94A3B8' }}>Water Stress</span><span style={{ fontWeight:600, color: envColor(100 - data.waterStress) }}>{data.waterStress}%</span>
                  <span style={{ color:'#94A3B8' }}>Land Degr.</span>
                  <span style={{ fontWeight:600, color: data.landDegradation === 'Critical' ? '#EF4444' : data.landDegradation === 'Severe' ? '#F97316' : '#EAB308' }}>
                    {data.landDegradation}
                  </span>
                </div>
              </div>
            )}
          </div>
        </Popup>
      </Marker>
    </>
  )
}

export default memo(DisasterMarker)
