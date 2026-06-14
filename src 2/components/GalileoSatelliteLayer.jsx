import { useMemo, useState, useEffect } from 'react'
import { Circle, Popup, Polyline } from 'react-leaflet'
import L from 'leaflet'
import { getGalileoConstellation, getGnssCoverage } from '../services/galileoService'

const PLANE_COLORS = ['#3B82F6', '#8B5CF6', '#EC4899']

function SignalIcon({ elevation }) {
  const bars = elevation > 60 ? 4 : elevation > 35 ? 3 : elevation > 15 ? 2 : 1
  return (
    <div style={{ display:'flex', gap:1, alignItems:'flex-end', height:10 }}>
      {[1,2,3,4].map(i => (
        <div key={i} style={{
          width:2, height: i * 2.5,
          borderRadius:1,
          background: i <= bars ? '#22C55E' : 'rgba(255,255,255,0.15)',
          opacity: i <= bars ? 1 : 0.3,
        }} />
      ))}
    </div>
  )
}

const satIcon = L.divIcon({
  className: '',
  html: '<div style="width:28px;height:28px;"></div>',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
})

export default function GalileoSatelliteLayer({ t, visible }) {
  const [now, setNow] = useState(Date.now())
  
  // Update satellite positions every 30 seconds
  useEffect(() => {
    if (!visible) return
    const id = setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(id)
  }, [visible])
  
  const constellation = useMemo(() => {
    if (!visible) return null
    return getGalileoConstellation(now)
  }, [visible, now])
  
  const africaCoverage = useMemo(() => {
    if (!visible || !constellation) return null
    const points = [
      { lat: 8, lng: 22, label: 'Central Africa' },
      { lat: -26, lng: 28, label: 'Southern Africa' },
      { lat: 15, lng: -15, label: 'West Africa' },
      { lat: 9, lng: 39, label: 'East Africa' },
      { lat: -18, lng: 35, label: 'Southeast Africa' },
      { lat: 24, lng: 13, label: 'North Africa' },
    ]
    return points.map(p => ({
      ...p,
      coverage: getGnssCoverage(p.lat, p.lng, now),
    }))
  }, [visible, now, constellation])

  if (!visible || !constellation) return null

  return (
    <>
      {/* Ground tracks / orbit traces for visible satellites */}
      {constellation.satellites.filter(s => s.visible).slice(0, 12).map(sat => (
        <Circle
          key={sat.prn}
          center={[sat.lat, sat.lng]}
          radius={800000}
          pathOptions={{
            color: PLANE_COLORS[sat.plane - 1],
            fill: true,
            fillColor: PLANE_COLORS[sat.plane - 1],
            fillOpacity: sat.elevation > 45 ? 0.25 : sat.elevation > 20 ? 0.12 : 0.06,
            weight: 1.5,
            opacity: sat.elevation > 45 ? 0.6 : 0.3,
          }}
        >
          <Popup>
            <div style={{ minWidth:160, fontFamily:'system-ui,sans-serif' }}>
              <div style={{ fontWeight:700, fontSize:13, color: PLANE_COLORS[sat.plane - 1], marginBottom:4 }}>
                SV {sat.name}
              </div>
              <div style={{ fontSize:11, color:'#666', lineHeight:1.6 }}>
                <div>PRN: {sat.prn}</div>
                <div>Orbit Plane: {sat.plane}</div>
                <div>Altitude: {sat.altitude.toLocaleString()} km</div>
                <div>Elevation: {sat.elevation}°</div>
                <div>Status: {sat.health}</div>
                <div style={{ display:'flex', alignItems:'center', gap:4, marginTop:2 }}>
                  Signal: <SignalIcon elevation={sat.elevation} />
                  <span style={{ fontSize:10, color:'#999' }}>
                    ({sat.elevation > 60 ? 'Strong' : sat.elevation > 25 ? 'Good' : 'Weak'})
                  </span>
                </div>
                <div style={{ color:'#999', fontSize:10, marginTop:4 }}>
                  {sat.timestamp.split('T')[1]?.split('.')[0]} UTC
                </div>
              </div>
            </div>
          </Popup>
        </Circle>
      ))}

      {/* Coverage quality indicators for key African regions */}
      {africaCoverage?.map(p => (
        <Circle
          key={p.label}
          center={[p.lat, p.lng]}
          radius={1200000}
          pathOptions={{
            color: p.coverage.hdop < 2 ? '#22C55E' : p.coverage.hdop < 4 ? '#EAB308' : '#EF4444',
            fill: true,
            fillOpacity: 0.08,
            weight: 1,
            dashArray: '4 4',
          }}
        >
          <Popup>
            <div style={{ minWidth:180, fontFamily:'system-ui,sans-serif' }}>
              <div style={{ fontWeight:700, fontSize:13, marginBottom:4 }}>
                📡 GNSS Coverage — {p.label}
              </div>
              <div style={{ fontSize:11, color:'#666', lineHeight:1.6 }}>
                <div>SVs visible: <strong>{p.coverage.satellitesVisible}</strong></div>
                <div>SVs usable: <strong>{p.coverage.satellitesUsable}</strong></div>
                <div>HDOP: <strong style={{
                  color: p.coverage.hdop < 2 ? '#22C55E' : p.coverage.hdop < 4 ? '#EAB308' : '#EF4444'
                }}>{p.coverage.hdop}</strong></div>
                <div>Quality: <strong>{p.coverage.coverage.toUpperCase()}</strong></div>
              </div>
            </div>
          </Popup>
        </Circle>
      ))}
    </>
  )
}
