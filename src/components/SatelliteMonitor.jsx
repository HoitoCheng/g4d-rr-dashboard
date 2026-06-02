import { useMemo } from 'react'
import { getSentinelIndices, getDegradationAnalysis } from '../services/sentinelService'
import { GlobeIcon, ChartIcon, AlertIcon } from '../constants/tokens'

function Gauge({ value, max, label, unit, color, size = 60 }) {
  const pct = Math.min(100, (value / max) * 100)
  return (
    <div style={{ textAlign:'center' }}>
      <div style={{
        width: size, height: size, borderRadius: '50%', position:'relative',
        margin: '0 auto 3px',
        background: `conic-gradient(${color} ${pct}%, rgba(255,255,255,0.05) ${pct}%)`,
        display:'flex', alignItems:'center', justifyContent:'center',
      }}>
        <div style={{
          width: size - 12, height: size - 12, borderRadius: '50%',
          background: 'rgba(0,0,0,0.4)',
          display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column',
        }}>
          <span style={{ fontSize:13, fontWeight:700, lineHeight:1 }}>{value}</span>
          {unit && <span style={{ fontSize:8, opacity:0.6 }}>{unit}</span>}
        </div>
      </div>
      <div style={{ fontSize:8, opacity:0.6 }}>{label}</div>
    </div>
  )
}

export default function SatelliteMonitor({ data, t }) {
  const analysis = useMemo(() => {
    if (!data || data.length === 0) return null
    const target = data.find(d => d.riskLevel === 'High') || data[0]
    const indices = getSentinelIndices(target.lat, target.lng)
    const degradation = getDegradationAnalysis(target.lat, target.lng)
    const avgNdvi = +(data.slice(0,10).reduce((s, d) => s + getSentinelIndices(d.lat, d.lng).ndvi, 0) / Math.min(data.length, 10)).toFixed(2)
    const avgLst = Math.round(data.slice(0,10).reduce((s, d) => s + getSentinelIndices(d.lat, d.lng).lst, 0) / Math.min(data.length, 10))
    return { indices, degradation, avgNdvi, avgLst }
  }, [data])

  if (!analysis) return null
  const { indices, degradation } = analysis

  const ndviColor = indices.ndvi > 0.5 ? '#22C55E' : indices.ndvi > 0.25 ? '#EAB308' : '#EF4444'
  const smiColor = indices.smi > 50 ? '#3B82F6' : indices.smi > 25 ? '#EAB308' : '#EF4444'
  const degColor = indices.degradationIndex > 0.5 ? '#EF4444' : indices.degradationIndex > 0.25 ? '#EAB308' : '#22C55E'

  return (
    <div style={{
      position:'absolute', top: 52, right: 10, zIndex: 1000,
      maxHeight: 'calc(100vh - 160px)', overflowY: 'auto',
      width: 200, padding: 10, borderRadius: 8,
      background: t.glassSide,
      border: `1px solid ${t.border}`,
      fontSize: 10, lineHeight: 1.5,
    }}>
      <div style={{ fontWeight: 600, marginBottom: 6, display:'flex', gap:4, alignItems:'center' }}>
        <GlobeIcon size={12} />
        <span>Copernicus Monitor</span>
        <span style={{ fontSize:8, opacity:0.4 }}>Sentinel</span>
      </div>

      <div style={{ display:'flex', justifyContent:'space-around', marginBottom:8 }}>
        <Gauge value={indices.ndvi} max={1} label="NDVI" unit="" color={ndviColor} size={48} />
        <Gauge value={indices.smi} max={100} label="Soil Moisture" unit="%" color={smiColor} size={48} />
        <Gauge value={indices.lst} max={50} label="Land Temp" unit="°C" color={indices.lst > 35 ? '#EF4444' : '#F59E0B'} size={48} />
      </div>

      <div style={{
        padding: '5px 7px', borderRadius: 5, marginBottom: 6,
        background: degColor + '12',
        border: `1px solid ${degColor}20`,
      }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <span style={{ fontSize:9, opacity:0.7 }}>Land Degradation</span>
          <span style={{ fontSize:10, fontWeight:700, color: degColor }}>
            {Math.round(indices.degradationIndex * 100)}%
          </span>
        </div>
        <div style={{ fontSize:8, opacity:0.5 }}>
          {indices.nearestBiome} · {indices.biome}
        </div>
      </div>

      <div style={{ marginBottom:4 }}>
        <div style={{ fontSize:9, opacity:0.7, marginBottom:3, display:'flex', alignItems:'center', gap:3 }}>
          <ChartIcon size={10} /> NDVI Trend (12mo)
        </div>
        <div style={{ display:'flex', alignItems:'flex-end', height:24, gap:2 }}>
          {degradation.ndviHistory.map((v, i) => (
            <div key={i} style={{
              flex:1, height:`${v * 60}%`, borderRadius:2,
              background: v > 0.4 ? '#22C55E' : v > 0.25 ? '#EAB308' : '#EF4444',
              opacity: 0.7,
              transition: 'height 0.3s',
            }} title={`${degradation.months[i]}: ${v}`} />
          ))}
        </div>
      </div>

      {degradation.degraded && (
        <div style={{
          fontSize:8, padding:'3px 5px', borderRadius:3, marginTop:4,
          background:'rgba(239,68,68,0.08)', color:'#EF4444',
          display:'flex', alignItems:'center', gap:3,
        }}>
          <AlertIcon size={10} />
          <span>Degradation detected: {degradation.degradationRate}</span>
        </div>
      )}

      <div style={{ fontSize:7, opacity:0.3, marginTop:6 }}>
        {indices.satelliteSource} · {indices.acqTime.split(' ')[0]}
      </div>
    </div>
  )
}
