import { useMemo, useState } from 'react'
import { Circle, Polyline, Tooltip, Popup } from 'react-leaflet'
import { getAfrefStations } from '../services/afrefGnssService'

const HAZARD_STYLES = {
  coastal_erosion: { color: '#EF4444', label: 'Coastal Erosion', icon: 'CE' },
  volcanic:        { color: '#F97316', label: 'Volcanic',        icon: 'VO' },
  landslide:       { color: '#EAB308', label: 'Landslide',       icon: 'LS' },
  seismic:         { color: '#8B5CF6', label: 'Seismic',         icon: 'SE' },
  flooding:        { color: '#3B82F6', label: 'Flooding',        icon: 'FL' },
  tectonic:        { color: '#EC4899', label: 'Tectonic',        icon: 'TE' },
  none:            { color: '#22C55E', label: 'Stable',          icon: 'ST' },
}

function getVelocityColor(v) {
  if (Math.abs(v) < 1) return '#22C55E'
  if (Math.abs(v) < 2.5) return '#EAB308'
  if (Math.abs(v) < 4) return '#F97316'
  return '#EF4444'
}

function getStationRadius(velUp) {
  const absV = Math.abs(velUp)
  if (absV >= 4) return 20000
  if (absV >= 2.5) return 14000
  if (absV >= 1) return 9000
  return 5000
}

export default function GnssStationLayer({ t, visible, onStationClick }) {
  const stations = useMemo(() => {
    if (!visible) return []
    return getAfrefStations()
  }, [visible])

  const [hovered, setHovered] = useState(null)

  if (!visible || stations.length === 0) return null

  return (
    <>
      {stations.map(st => {
        const hazard = HAZARD_STYLES[st.hazard] || HAZARD_STYLES.none
        const vColor = getVelocityColor(st.velUp)
        const radius = getStationRadius(st.velUp)
        const isAlert = st.alertActive

        return (
          <Circle
            key={st.id}
            center={[st.lat, st.lng]}
            radius={radius}
            pathOptions={{
              color: vColor,
              fill: true,
              fillColor: vColor,
              fillOpacity: isAlert ? 0.2 : 0.08,
              weight: isAlert ? 2.5 : 1.5,
              opacity: isAlert ? 0.8 : 0.4,
            }}
          >
            <Tooltip permanent direction="top" offset={[0, -8]}>
              <div style={{
                fontSize: 10, fontWeight: 700, fontFamily: 'monospace',
                whiteSpace: 'nowrap',
                color: isAlert ? '#EF4444' : '#555',
              }}>
                {st.id} {st.velUp > 0 ? '+' : ''}{st.velUp.toFixed(1)}mm/yr
              </div>
            </Tooltip>
            <Popup>
              <div style={{ minWidth: 200, fontFamily: 'system-ui,sans-serif' }}>
                <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 4, display: 'flex', gap: 4, alignItems: 'center' }}>
                  <span style={{ color: hazard.color }}>■</span>
                  <span>AFREF Station {st.id} — {st.name}</span>
                </div>
                <div style={{ color: t.secondary, fontSize: 10, lineHeight: 1.7 }}>
                  <div>Country: {st.country}</div>
                  <div>Coordinates: {st.lat.toFixed(4)}°{st.lat > 0 ? 'N' : 'S'}, {st.lng.toFixed(4)}°{st.lng > 0 ? 'E' : 'W'}</div>
                  <div style={{ marginTop: 3, padding: '3px 5px', background: `${vColor}12`, borderRadius: 3, border: `1px solid ${vColor}30` }}>
                    <strong>GNSS 3D Deformation</strong>
                    <div>East: {st.velEast > 0 ? '+' : ''}{st.velEast.toFixed(1)} mm/yr</div>
                    <div>North: {st.velNorth > 0 ? '+' : ''}{st.velNorth.toFixed(1)} mm/yr</div>
                    <div>Vertical: <span style={{ color: vColor, fontWeight: 700 }}>{st.velUp > 0 ? '+' : ''}{st.velUp.toFixed(1)} mm/yr</span></div>
                    <div>Horizontal: {st.velocityVector.horizontal.toFixed(1)} mm/yr</div>
                  </div>
                  <div style={{ marginTop: 3 }}>
                    Hazard: <strong style={{ color: hazard.color }}>{hazard.label}</strong>
                    <span style={{ float: 'right' }}>Risk: <strong style={{
                      color: st.risk === 'critical' ? '#EF4444' : st.risk === 'high' ? '#F97316' : st.risk === 'moderate' ? '#EAB308' : '#22C55E'
                    }}>{st.risk.toUpperCase()}</strong></span>
                  </div>
                  {isAlert && (
                    <div style={{ marginTop: 3, padding: '2px 4px', background: 'rgba(239,68,68,0.1)', borderRadius: 3, color: '#EF4444', fontSize: 10 }}>
                      ⚠ Alert: Vertical displacement exceeds threshold ({st.alertThreshold} mm/yr)
                    </div>
                  )}
                  <div style={{ color: t.muted, fontSize: 10, marginTop: 3 }}>
                    Data source: AFREF · IGS · UNAVCO
                  </div>
                </div>
              </div>
            </Popup>
          </Circle>
        )
      })}

      {/* Velocity vector lines for at-risk stations */}
      {stations.filter(s => s.alertActive).slice(0, 5).map(st => {
        const scale = 0.05
        const endLat = st.lat + st.velNorth * scale
        const endLng = st.lng + st.velEast * scale
        return (
          <Polyline
            key={`vec-${st.id}`}
            positions={[[st.lat, st.lng], [endLat, endLng]]}
            pathOptions={{
              color: '#EF4444',
              weight: 2,
              opacity: 0.5,
              dashArray: null,
            }}
          >
            <Tooltip>
              <div style={{ fontSize: 10 }}>
                Displacement vector: {st.velocityVector.horizontal.toFixed(1)} mm/yr
              </div>
            </Tooltip>
          </Polyline>
        )
      })}
    </>
  )
}
