import { useMemo, useState } from 'react'
import { Circle, Tooltip, Polyline, Popup } from 'react-leaflet'
import { getGnssDeformationStations } from '../services/sarGalileoService'

/**
 * GNSS Ground Deformation Monitoring Network
 * 
 * Uses permanent GNSS stations to measure ground displacement
 * via precise point positioning (PPP) and real-time kinematic (RTK).
 * Critical for:
 * - Land subsidence monitoring (coastal erosion, groundwater extraction)
 * - Volcanic deformation early warning
 * - Seismic fault activity
 * - Landslide detection
 */

const HAZARD_COLORS = {
  coastal_erosion: { color: '#EF4444', label: 'Coastal Erosion' },
  flooding:        { color: '#3B82F6', label: 'Flood Risk' },
  volcanic:        { color: '#F97316', label: 'Volcanic Activity' },
  seismic:         { color: '#8B5CF6', label: 'Seismic' },
  groundwater:     { color: '#EAB308', label: 'Groundwater Depletion' },
  none:            { color: '#22C55E', label: 'Stable' },
}

function getVelocityColor(v) {
  if (Math.abs(v) < 1) return '#22C55E'
  if (Math.abs(v) < 3) return '#EAB308'
  return '#EF4444'
}

export default function GnssDeformationLayer({ t, visible }) {
  const [expandedStation, setExpandedStation] = useState(null)

  const data = useMemo(() => {
    if (!visible) return null
    return getGnssDeformationStations()
  }, [visible])

  if (!visible || !data) return null

  return (
    <>
      {data.stations.map(station => {
        const hazard = HAZARD_COLORS[station.hazard] || HAZARD_COLORS.none
        const vColor = getVelocityColor(station.velocity)
        const radius = Math.max(5000, Math.abs(station.velocity) * 3000 + 5000)

        return (
          <Circle
            key={station.id}
            center={[station.lat, station.lng]}
            radius={radius}
            pathOptions={{
              color: vColor,
              fill: true,
              fillColor: vColor,
              fillOpacity: station.velocity < -2 ? 0.15 : 0.06,
              weight: station.velocity < -2 ? 2 : 1,
              opacity: station.velocity < -2 ? 0.6 : 0.3,
            }}
          >
            <Tooltip permanent direction="top">
              <div style={{ fontSize:9, whiteSpace:'nowrap', color: t.dark ? '#fff' : '#333' }}>
                {station.name} · {station.velocity > 0 ? '+' : ''}{station.velocity}mm/yr
              </div>
            </Tooltip>
            <Popup>
              <div style={{ minWidth:180 }}>
                <div style={{ fontWeight:700, fontSize:13, marginBottom:4 }}>
                  🏗 GNSS Station {station.id}
                </div>
                <div style={{ fontSize:11, color:'#666', lineHeight:1.6 }}>
                  <div>Location: {station.name}</div>
                  <div>Velocity: <strong style={{ color: vColor }}>{station.velocity} mm/yr</strong></div>
                  <div>Trend: <strong>{station.trend}</strong></div>
                  <div>Hazard: <strong style={{ color: hazard.color }}>{hazard.label}</strong></div>
                  <div style={{ fontSize:10, color:'#999', marginTop:4 }}>
                    GNSS PPP · Daily solutions
                  </div>
                  <div style={{ fontSize:10, color:'#999' }}>
                    Data: UNAVCO · IGS · AFREF
                  </div>
                </div>
              </div>
            </Popup>
          </Circle>
        )
      })}
    </>
  )
}
