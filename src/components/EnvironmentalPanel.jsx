import { useState, useMemo } from 'react'

function Bar({ value, maxWidth = 80, color }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap: 6, width: '100%' }}>
      <div style={{
        flex: 1, height: 5, borderRadius: 3,
        background: 'rgba(255,255,255,0.06)',
        overflow: 'hidden',
      }}>
        <div style={{
          width: `${(value / 100) * 100}%`, height: '100%',
          borderRadius: 3, background: color,
          transition: 'width 0.6s ease',
        }} />
      </div>
      <span style={{ fontSize: 10, fontWeight: 600, minWidth: 28, textAlign:'right' }}>{value}</span>
    </div>
  )
}

export default function EnvironmentalPanel({ data, t, style: extStyle }) {
  const [collapsed, setCollapsed] = useState(false)

  const envStats = useMemo(() => {
    if (!data || data.length === 0) return null
    const withEnv = data.filter(d => d.envIndex !== undefined)
    if (withEnv.length === 0) return null

    const avgIndex = withEnv.reduce((s, d) => s + d.envIndex, 0) / withEnv.length
    const avgNdvi = withEnv.reduce((s, d) => s + (d.ndvi || 0), 0) / withEnv.length
    const avgMoisture = withEnv.reduce((s, d) => s + (d.soilMoisture || 0), 0) / withEnv.length
    const avgWater = withEnv.reduce((s, d) => s + (d.waterStress || 0), 0) / withEnv.length
    const criticalDeg = withEnv.filter(d => d.landDegradation === 'Critical')
    const severeDeg = withEnv.filter(d => d.landDegradation === 'Severe')
    const moderateDeg = withEnv.filter(d => d.landDegradation === 'Moderate')
    const sorted = [...withEnv].sort((a, b) => a.envIndex - b.envIndex)
    const top3 = sorted.slice(0, 3)
    const highCount = withEnv.filter(d => d.riskLevel === 'High').length
    const trend = highCount / withEnv.length

    return {
      avgIndex: Math.round(avgIndex),
      avgNdvi: avgNdvi.toFixed(2),
      avgMoisture: Math.round(avgMoisture),
      avgWater: Math.round(avgWater),
      criticalCount: criticalDeg.length,
      severeCount: severeDeg.length,
      moderateCount: moderateDeg.length,
      top3,
      highRatio: Math.round(trend * 100),
      total: withEnv.length,
    }
  }, [data])

  if (!envStats) return null

  return (
    <div style={{
      position:'absolute', bottom: 44, left: 295, zIndex: 1000,
      color: t.primary,
      padding: collapsed ? '6px 12px' : '10px 14px',
      borderRadius: 8, minWidth: collapsed ? 120 : 200,
      background: t.glassSide,
      border: `1px solid ${t.border}`,
      fontSize: 10, lineHeight: 1.6,
      ...(extStyle || {}),
    }}>
      <div onClick={() => setCollapsed(v => !v)}
        style={{ cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'space-between' }}
      >
        <div style={{ fontWeight: 600, color: t.primary, fontSize: 10 }}>
          Environment Health Index
        </div>
        <span style={{ color: t.muted, fontSize: 10 }}>{collapsed ? '▸' : '▾'}</span>
      </div>

      {!collapsed && (
        <>
          <div style={{ display:'flex', alignItems:'baseline', gap: 6, margin: '4px 0 6px' }}>
            <span style={{
              fontSize: 22, fontWeight: 700,
              color: envStats.avgIndex > 45 ? '#22C55E' : envStats.avgIndex > 30 ? '#EAB308' : '#EF4444'
            }}>
              {envStats.avgIndex}
            </span>
            <span style={{ color: t.muted, fontSize: 10 }}>/100 · {envStats.total} locations</span>
          </div>

          <div style={{ borderTop: `1px solid ${t.border}`, paddingTop: 6 }}>
            <div style={{ color: t.secondary, marginBottom: 4, fontSize: 10, fontWeight: 500 }}>Environmental Factors</div>
            <div style={{ display:'flex', alignItems:'center', gap: 5 }}>
              <span style={{ color: t.muted, minWidth: 44, fontSize: 10 }}>NDVI</span>
              <Bar value={Math.round(envStats.avgNdvi * 100)} color="#22C55E" />
            </div>
            <div style={{ display:'flex', alignItems:'center', gap: 5 }}>
              <span style={{ color: t.muted, minWidth: 44, fontSize: 10 }}>Soil H₂O</span>
              <Bar value={envStats.avgMoisture} color="#3B82F6" />
            </div>
            <div style={{ display:'flex', alignItems:'center', gap: 5 }}>
              <span style={{ color: t.muted, minWidth: 44, fontSize: 10 }}>Water Stress</span>
              <Bar value={envStats.avgWater} color="#F97316" />
            </div>
          </div>

          <div style={{ borderTop: `1px solid ${t.border}`, paddingTop: 5, marginTop: 5 }}>
            <div style={{ color: t.secondary, fontSize: 10, fontWeight: 500, marginBottom: 3 }}>Land Degradation</div>
            <div style={{ display:'flex', gap: 8, fontSize: 10 }}>
              <span style={{ color: '#EF4444' }}>Critical: {envStats.criticalCount}</span>
              <span style={{ color: '#F97316' }}>Severe: {envStats.severeCount}</span>
              <span style={{ color: '#EAB308' }}>Moderate: {envStats.moderateCount}</span>
            </div>
          </div>

          <div style={{ borderTop: `1px solid ${t.border}`, paddingTop: 5, marginTop: 5 }}>
            <div style={{ color: t.muted, fontSize: 10 }}>
              <span style={{ fontWeight: 600, color: t.secondary }}>Most Critical:</span>{' '}
              {envStats.top3.map(d => d.location.split(',')[0]).join(' · ')}
            </div>
            <div style={{ color: t.muted, fontSize: 10, marginTop: 2 }}>
              <span style={{ fontWeight: 600, color: t.secondary }}>High-Risk Ratio:</span>{' '}
              <span style={{ color: envStats.highRatio > 40 ? '#EF4444' : '#EAB308' }}>{envStats.highRatio}%</span>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
