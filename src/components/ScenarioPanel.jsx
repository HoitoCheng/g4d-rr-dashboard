import { useState, useMemo } from 'react'
import { getSentinelIndices, getDegradationAnalysis } from '../services/sentinelService'

/**
 * Pre-built Africa disaster scenarios that demonstrate the GNSS + drone + satellite workflow
 */

const SCENARIOS = [
  {
    id: 'mozambique-cyclone',
    title: 'Mozambique Cyclone Response',
    subtitle: 'GNSS-Guided Search & Rescue',
    icon: '🌀',
    location: 'Beira, Mozambique',
    lat: -19.8436, lng: 34.8389,
    type: 'Flood',
    riskLevel: 'High',
    description: 'Category 4 cyclone making landfall near Beira. 200,000+ affected. Widespread flooding requires immediate drone-based search & rescue coordination using Galileo GNSS for precise waypoint navigation.',
    gnssRole: 'High-precision Galileo GNSS enables sub-meter drone waypoint navigation in flooded urban areas where visual landmarks are obscured.',
    dronePlan: 'Deploy 8 drones from Maputo Hub: 6 for grid search pattern over 25km² flooded area, 2 for supply drops to stranded communities identified by thermal sensors.',
    satelliteData: 'Sentinel-1 SAR flood mapping + Sentinel-2 optical for damage assessment. NDWI anomaly detection identifies submerged roads.',
    impact: 'Reduces search time by 60% vs ground teams. Enables night operations via GNSS-guided autonomous flight.',
    missions: 4,
    satellites: 6,
  },
  {
    id: 'sahel-drought',
    title: 'Sahel Drought Assessment',
    subtitle: 'Satellite + GNSS Land Degradation',
    icon: '🏜️',
    location: 'Sahel Belt, Niger',
    lat: 14.5, lng: 5.0,
    type: 'Drought',
    riskLevel: 'High',
    description: 'Severe drought affecting 12M people across the Sahel. 40% crop failure. GNSS-referenced satellite monitoring required for targeted relief.',
    gnssRole: 'Galileo GNSS provides precise geo-referencing for Sentinel-2 imagery, enabling pixel-accurate change detection of vegetation loss over months.',
    dronePlan: '5 drones from Accra Hub perform radial surveys over 100km transects. Multi-spectral cameras capture vegetation indices at GNSS-tagged waypoints.',
    satelliteData: 'Sentinel-2 NDVI time series analysis over 24 months. Land surface temperature from Sentinel-3 identifies heat-stressed zones.',
    impact: 'Enables precision targeting of food aid to worst-affected areas identified by GNSS-referenced satellite data.',
    missions: 3,
    satellites: 8,
  },
  {
    id: 'congo-flood',
    title: 'Congo Basin Flood Response',
    subtitle: 'Drone Swarm + GNSS Coordination',
    icon: '🌊',
    location: 'Kinshasa, DRC',
    lat: -4.4419, lng: 15.2663,
    type: 'Flood',
    riskLevel: 'High',
    description: 'Congo River at record levels. 300,000 displaced in Kinshasa and surrounding areas. Coordinated drone swarm response needed for search & supply.',
    gnssRole: 'Galileo\'s multi-constellation support enables simultaneous GNSS positioning for drone swarm coordination, preventing mid-air collisions.',
    dronePlan: 'Coordinated 12-drone swarm from Kinshasa Hub: 8 for grid search over 30km², 4 for high-priority supply drops to identified hotspots.',
    satelliteData: 'Sentinel-1 flood extent mapping updated every 6 days. GNSS ground-truth points validate satellite flood boundaries.',
    impact: 'Drone swarm covers 5x more area than ground teams. GNSS coordination enables safe simultaneous operations.',
    missions: 5,
    satellites: 7,
  },
  {
    id: 'kenya-wildfire',
    title: 'East Africa Wildfire',
    subtitle: 'Thermal + GNSS Drone Response',
    icon: '🔥',
    location: 'Great Rift Valley, Kenya',
    lat: -1.3, lng: 36.0,
    type: 'Wildfire',
    riskLevel: 'High',
    description: 'Wildfires spreading rapidly through the Rift Valley savanna. Threatening wildlife reserves and communities. Rapid aerial assessment needed.',
    gnssRole: 'Galileo GNSS provides precise fire perimeter mapping. Drone waypoints calculated to avoid fire zones using real-time GNSS position updates.',
    dronePlan: '6 drones from Nairobi Hub: 3 with thermal cameras for fire hotspot mapping, 3 for firebreak assessment. GNSS-guided safe return when battery critical.',
    satelliteData: 'Sentinel-3 SLSTR thermal bands detect active fires. GNSS coordinates relayed to drone swarm for targeted thermal inspection.',
    impact: 'Real-time fire perimeter updates every 5 minutes. GNSS-guided drones operate safely in smoke conditions.',
    missions: 3,
    satellites: 5,
  },
  {
    id: 'west-africa-erosion',
    title: 'West African Coastal Erosion',
    subtitle: 'GNSS Long-term Monitoring',
    icon: '🌍',
    location: 'Accra Coast, Ghana',
    lat: 5.5, lng: -0.25,
    type: 'Flood',
    riskLevel: 'Medium',
    description: 'Coastal erosion rates of 2-5m/year threatening communities and infrastructure. Long-term GNSS monitoring program for coastal management.',
    gnssRole: 'Galileo\'s Precise Point Positioning enables mm-level monitoring of coastline changes via GNSS reflectometry and ground station networks.',
    dronePlan: 'Monthly drone surveys along 50km coastline. GNSS-tagged orthomosaic images enable year-over-year change detection with cm accuracy.',
    satelliteData: 'Sentinel-2 10m resolution imagery for coastline extraction. GNSS ground control points improve accuracy to sub-meter.',
    impact: 'Early warning system for coastal communities. Data-driven coastal defense planning.',
    missions: 2,
    satellites: 9,
  },
]

export default function ScenarioPanel({ t, onActivateScenario }) {
  const [selected, setSelected] = useState(null)

  return (
    <div style={{
      position:'absolute', top: 52, right: 10, zIndex: 1000,
      width: 280, maxHeight: 'calc(100vh - 100px)', overflowY: 'auto',
      padding: 10, borderRadius: 8,
      background: t.glassSide,
      border: `1px solid ${t.border}`,
      fontSize: 10, lineHeight: 1.5,
    }}>
      <div style={{ fontWeight: 600, fontSize: 11, marginBottom: 8, display:'flex', gap:4, alignItems:'center' }}>
        <span>🎯 Africa Scenarios</span>
        <span style={{ fontSize:8, opacity:0.5 }}>GNSS + Drone + Satellite</span>
      </div>

      {SCENARIOS.map(s => (
        <div key={s.id} onClick={() => setSelected(selected === s.id ? null : s.id)} style={{
          padding: '6px 8px', borderRadius: 6, marginBottom: 4, cursor:'pointer',
          background: selected === s.id ? 'rgba(59,130,246,0.1)' : 'transparent',
          border: selected === s.id ? '1px solid rgba(59,130,246,0.2)' : '1px solid transparent',
          transition: 'all 0.15s',
        }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
          onMouseLeave={e => e.currentTarget.style.background = selected === s.id ? 'rgba(59,130,246,0.1)' : 'transparent'}
        >
          <div style={{ display:'flex', gap:6, alignItems:'flex-start' }}>
            <span style={{ fontSize:16 }}>{s.icon}</span>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontWeight:600, fontSize:10, color: t.primary }}>{s.title}</div>
              <div style={{ fontSize:8, color: t.muted, marginTop:1 }}>{s.subtitle}</div>
              <div style={{ fontSize:8, color: t.muted }}>{s.location}</div>
            </div>
          </div>

          {selected === s.id && (
            <div style={{ marginTop:6, paddingTop:6, borderTop: `1px solid ${t.border}` }}>
              <div style={{ fontSize:9, color: t.primary, lineHeight:1.5, marginBottom:5 }}>{s.description}</div>

              <div style={{ marginBottom:4 }}>
                <div style={{ fontSize:8, fontWeight:600, color: '#3B82F6', marginBottom:2 }}>📡 GNSS Application</div>
                <div style={{ fontSize:8, color: t.muted, lineHeight:1.5 }}>{s.gnssRole}</div>
              </div>

              <div style={{ marginBottom:4 }}>
                <div style={{ fontSize:8, fontWeight:600, color: '#22C55E', marginBottom:2 }}>🚁 Drone Plan</div>
                <div style={{ fontSize:8, color: t.muted, lineHeight:1.5 }}>{s.dronePlan}</div>
              </div>

              <div style={{ marginBottom:4 }}>
                <div style={{ fontSize:8, fontWeight:600, color: '#8B5CF6', marginBottom:2 }}>🛰 Satellite Data</div>
                <div style={{ fontSize:8, color: t.muted, lineHeight:1.5 }}>{s.satelliteData}</div>
              </div>

              <div style={{
                padding: '4px 6px', borderRadius: 4, marginTop: 5,
                background: 'rgba(34,197,94,0.1)',
                border: '1px solid rgba(34,197,94,0.2)',
                fontSize: 8, color: '#22C55E',
              }}>
                {s.impact}
              </div>

              <div style={{ display:'flex', gap:6, marginTop:5 }}>
                <button onClick={(e) => { e.stopPropagation(); onActivateScenario?.(s); }} style={{
                  flex:1, padding:'4px 0', borderRadius:4,
                  background: '#3B82F6', border:'none',
                  color:'white', fontSize:9, fontWeight:600, cursor:'pointer',
                }}>
                  Activate Mission
                </button>
              </div>

              <div style={{ display:'flex', gap:8, marginTop:4, fontSize:8, color: t.muted }}>
                <span>{s.missions} drone missions</span>
                <span>{s.satellites} satellites</span>
              </div>
            </div>
          )}
        </div>
      ))}

      <div style={{ fontSize:7, textAlign:'center', marginTop:6, opacity:0.3 }}>
        Galileo GNSS · Copernicus Sentinel · ESA
      </div>
    </div>
  )
}

export { SCENARIOS }
