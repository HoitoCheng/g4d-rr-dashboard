import { useState, useMemo } from 'react'

function Bar({ value, color }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap: 6, width: '100%' }}>
      <div style={{
        flex: 1, height: 4, borderRadius: 2,
        background: 'rgba(255,255,255,0.06)',
        overflow: 'hidden',
      }}>
        <div style={{
          width: `${Math.min(value, 100)}%`, height: '100%',
          borderRadius: 2, background: color,
          transition: 'width 0.6s ease',
        }} />
      </div>
      <span style={{ fontSize: 10, fontWeight: 500, minWidth: 24, textAlign:'right', color: 'rgba(255,255,255,0.5)' }}>{value}</span>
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
    return {
      avgIndex: Math.round(avgIndex),
      avgNdvi: avgNdvi.toFixed(2),
      avgMoisture: Math.round(avgMoisture),
      avgWater: Math.round(avgWater),
      criticalCount: criticalDeg.length,
      severeCount: severeDeg.length,
      moderateCount: moderateDeg.length,
      top3,
      highRatio: Math.round((highCount / withEnv.length) * 100),
      total: withEnv.length,
    }
  }, [data])

  if (!envStats) return null

  return (
    <div style={{
      position:'absolute', bottom: 44, left: 295, zIndex: 1000,
      color: '#fff',
      padding: collapsed ? '8px 14px' : '12px 16px',
      borderRadius: 4, minWidth: collapsed ? 120 : 220,
      background: 'rgba(18,22,36,0.7)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      border: '1px solid rgba(141,141,141,0.2)',
      fontSize: 10, lineHeight: 1.6,
      ...(extStyle || {}),
    }}>
      <div onClick={() => setCollapsed(v => !v)}
        style={{ cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'space-between' }}
      >
        <div style={{ fontWeight: 500, color: '#fff', fontSize: 11 }}>Env. Health Index</div>
        <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10 }}>{collapsed ? '▸' : '▾'}</span>
      </div>

      {!collapsed && (
        <>
          <div style={{ display:'flex', alignItems:'baseline', gap: 6, margin: '6px 0 8px' }}>
            <div style={{
              fontSize: 22, fontWeight: 700,
              background: 'linear-gradient(135deg, #5E9EFF, #00d4ff)',
              WebkitBackgroundClip:'text',
              WebkitTextFillColor:'transparent',
            }}>
              {envStats.avgIndex}
            </div>
            <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10 }}>/100 · {envStats.total} locations</span>
          </div>

          <div style={{ borderTop: '1px solid rgba(141,141,141,0.15)', paddingTop: 6 }}>
            <div style={{ color: 'rgba(255,255,255,0.65)', marginBottom: 4, fontSize: 10, fontWeight: 500 }}>Environmental Factors</div>
            <Bar value={Math.round(envStats.avgNdvi * 100)} color="#22C55E" />
            <Bar value={envStats.avgMoisture} color="#3B82F6" />
            <Bar value={envStats.avgWater} color="#F97316" />
          </div>

          <div style={{ borderTop: '1px solid rgba(141,141,141,0.15)', paddingTop: 5, marginTop: 5 }}>
            <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: 10, fontWeight: 500, marginBottom: 3 }}>Land Degradation</div>
            <div style={{ display:'flex', gap: 8, fontSize: 10 }}>
              <span style={{ color: '#EF4444' }}>Critical: {envStats.criticalCount}</span>
              <span style={{ color: '#F97316' }}>Severe: {envStats.severeCount}</span>
              <span style={{ color: '#EAB308' }}>Moderate: {envStats.moderateCount}</span>
            </div>
          </div>

          <div style={{ borderTop: '1px solid rgba(141,141,141,0.15)', paddingTop: 5, marginTop: 5 }}>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10 }}>
              <span style={{ color: 'rgba(255,255,255,0.65)' }}>Most Critical:</span>{' '}
              {envStats.top3.map(d => d.location.split(',')[0]).join(' · ')}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
