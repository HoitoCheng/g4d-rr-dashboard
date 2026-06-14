import { useMemo } from 'react'
import { FloodIcon, FireIcon, SunIcon } from '../constants/tokens'

const disasterIcons = { Flood: FloodIcon, Wildfire: FireIcon, Drought: SunIcon }

export default function StatsBar({ data, t, dataSource }) {
  const stats = useMemo(() => {
    const byType = { Flood:0, Wildfire:0, Drought:0 }
    data.forEach(d => { if (byType[d.type] !== undefined) byType[d.type]++ })
    return { byType, total: data.length }
  }, [data])

  return (
    <div style={{
      position:'absolute', bottom:0, left:0, right:0, zIndex:1000, height:40,
      display:'flex', alignItems:'center', justifyContent:'center', gap:28,
      background: 'rgba(18,22,36,0.75)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderTop: '1px solid rgba(141,141,141,0.2)',
      fontSize:11, color: 'rgba(255,255,255,0.4)',
    }}>
      <span>Total <strong style={{ color: '#fff', fontWeight:500 }}>{stats.total}</strong></span>
      {Object.entries(stats.byType).map(([type, count]) => {
        const Icon = disasterIcons[type]
        return (
          <div key={type} style={{ display:'flex', alignItems:'center', gap:5 }}>
            {Icon && <Icon />}
            {type}
            <strong style={{ color: '#fff', fontWeight:500 }}>{count}</strong>
          </div>
        )
      })}
      <span style={{ fontSize:9, opacity:0.5 }}>
        {dataSource === 'live' ? 'via NASA EONET' : 'Sample Data'}
      </span>
    </div>
  )
}
