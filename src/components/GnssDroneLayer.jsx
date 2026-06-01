import { useMemo, useState, useRef, useEffect } from 'react'
import { Polyline, Circle, Polygon, Tooltip, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import { planDroneMission, DRONE_HUBS } from '../services/droneGnssPlanner'

const HUB_COLORS = {
  regional: '#22C55E',
  tactical: '#3B82F6',
}

const PATTERN_COLORS = {
  lawnmower: '#F59E0B',
  spiral: '#8B5CF6',
  radial: '#EF4444',
  supply: '#06B6D4',
}

const hubDivIcon = L.divIcon({
  className: '',
  html: '<div style="width:18px;height:18px;"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

export default function GnssDroneLayer({ data, t, visible }) {
  const missions = useMemo(() => {
    if (!visible || !data || data.length === 0) return null
    const targets = data.filter(d => d.riskLevel === 'High' || d.riskLevel === 'Medium')
    return targets.slice(0, 6).map(d => planDroneMission(d))
  }, [data, visible])

  if (!visible || !missions || missions.length === 0) return null

  return (
    <>
      {/* Drone hubs */}
      {DRONE_HUBS.map(hub => (
        <Circle
          key={hub.name}
          center={[hub.lat, hub.lng]}
          radius={6000}
          pathOptions={{
            color: HUB_COLORS[hub.type] || '#22C55E',
            fill: true,
            fillOpacity: 0.15,
            weight: 2,
            opacity: 0.6,
          }}
        >
          <Tooltip permanent direction="top" offset={[0, -10]}>
            <div style={{ fontSize:9, fontWeight:700, whiteSpace:'nowrap' }}>
              🚁 {hub.name}
            </div>
          </Tooltip>
          <Popup>
            <div style={{ fontSize:11, lineHeight:1.6, minWidth:140 }}>
              <strong>{hub.name}</strong>
              <div>Region: {hub.region}</div>
              <div>Drones: {hub.drones}</div>
              <div>Type: {hub.type}</div>
            </div>
          </Popup>
        </Circle>
      ))}

      {/* Mission routes */}
      {missions.map((mission, mi) => {
        const positions = mission.waypoints.map(wp => [wp.lat, wp.lng])
        const color = PATTERN_COLORS[mission.pattern.type] || '#F59E0B'
        const center = [mission.waypoints[0].lat, mission.waypoints[0].lng]
        
        return (
          <Polyline
            key={`mission-${mission.eventId}`}
            positions={positions}
            pathOptions={{
              color,
              weight: 2.5,
              opacity: 0.6,
              dashArray: '8 6',
            }}
          >
            <Tooltip sticky>
              <div style={{ fontSize:10, lineHeight:1.5, minWidth:180 }}>
                <div style={{ fontWeight:700 }}>{mission.eventLocation}</div>
                <div style={{ color:'#999' }}>{mission.pattern.label}</div>
                <div>WPs: {mission.missionStats.totalWaypoints}</div>
                <div>Distance: {mission.missionStats.totalDistanceKm} km</div>
                <div>Flight: {mission.missionStats.flightTimeMinutes} min</div>
                <div>Drones: {mission.missionStats.recommendedDrones}</div>
                <div>GNSS: {mission.missionStats.gnssQuality} (HDOP {mission.missionStats.HDOP})</div>
              </div>
            </Tooltip>
          </Polyline>
        )
      })}

      {/* Hub → mission connection lines */}
      {missions.map(mission => (
        <Polyline
          key={`conn-${mission.eventId}`}
          positions={[
            [mission.hub.lat, mission.hub.lng],
            [mission.waypoints[0].lat, mission.waypoints[0].lng],
          ]}
          pathOptions={{
            color: '#6366F1',
            weight: 1,
            opacity: 0.25,
            dashArray: '4 8',
          }}
        />
      ))}
    </>
  )
}
