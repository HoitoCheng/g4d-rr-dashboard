import { useMemo } from 'react'
import { SearchIcon, PinIcon, FloodIcon, FireIcon, SunIcon, riskColors } from '../constants/tokens'

const iconMap = {
  Flood:   FloodIcon,
  Wildfire: FireIcon,
  Drought: SunIcon,
}

export default function Sidebar({ data, onItemClick, search, onSearchChange, filterType, onFilterChange, t, dataSource, loading }) {
  const counts = useMemo(() => {
    const c = { total: data.length, Flood: 0, Wildfire: 0, Drought: 0 }
    data.forEach(d => { if (c[d.type] !== undefined) c[d.type]++ })
    return c
  }, [data])

  const filters = [
    { key:'', label:'All', count: counts.total },
    { key:'Flood', label:'Flood', count: counts.Flood, Icon: FloodIcon },
    { key:'Wildfire', label:'Wildfire', count: counts.Wildfire, Icon: FireIcon },
    { key:'Drought', label:'Drought', count: counts.Drought, Icon: SunIcon },
  ]

  return (
    <aside style={{
      position:'absolute', top:52, left:0, zIndex:1000,
      width:280, height:'calc(100vh - 52px - 40px)',
      display:'flex', flexDirection:'column',
      background: t.glassSide,
      borderRight: `1px solid ${t.border}`,
      backdropFilter: 'blur(16px)',
    }}>
      <div style={{ padding:10, borderBottom: `1px solid ${t.border}` }}>
        <div style={{
          display:'flex', alignItems:'center', gap:6,
          padding:'5px 8px', borderRadius:6,
          background: t.inputBg,
          border: `1px solid ${t.border}`,
          marginBottom:8,
        }}>
          <span style={{ color: t.muted, display:'flex' }}><SearchIcon /></span>
          <input placeholder="Search disasters..." value={search} onChange={e => onSearchChange(e.target.value)}
            style={{ flex:1, background:'none', border:'none', outline:'none', fontSize:11, color: t.primary }}
          />
        </div>
        <div style={{ display:'flex', gap:4 }}>
          {filters.map(f => {
            const active = f.key === filterType || (f.key === '' && !filterType)
            return (
              <button key={f.key} onClick={() => onFilterChange(f.key)} style={{
                flex:1, padding:'4px 0', borderRadius:5,
                border: active ? `1px solid ${t.border}` : '1px solid transparent',
                background: active ? (t.dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)') : 'transparent',
                cursor:'pointer', fontSize:10, fontWeight:500,
                color: active ? t.primary : t.muted,
                display:'flex', alignItems:'center', justifyContent:'center', gap:3,
              }}>
                {f.Icon && <f.Icon />}
                {f.label}
                <span style={{
                  display:'inline-flex', alignItems:'center', justifyContent:'center',
                  minWidth:14, height:12, borderRadius:999,
                  background: active ? (t.dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.06)') : (t.dark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)'),
                  fontSize:9, padding:'0 3px',
                }}>{f.count}</span>
              </button>
            )
          })}
        </div>
        {dataSource === 'live' && (
          <div style={{ marginTop:6, fontSize:9, color: t.muted, display:'flex', alignItems:'center', gap:4 }}>
            <span style={{
              width:5, height:5, borderRadius:'50%',
              background: loading ? '#EAB308' : '#22C55E',
              display:'inline-block',
            }} />
            {loading ? 'Fetching live data...' : `NASA EONET · ${data.length} Africa events`}
          </div>
        )}
      </div>

      <div style={{ flex:1, overflowY:'auto', padding:'4px 6px 20px' }}>
        {loading ? (
          <div style={{ textAlign:'center', padding:32, color: t.muted, fontSize:11 }}>
            <div style={{ marginBottom:8 }}>
              <span style={{
                display:'inline-block', width:16, height:16, borderRadius:'50%',
                border:'2px solid transparent', borderTopColor: t.primary,
                animation:'spin 0.8s linear infinite',
              }} />
            </div>
            Loading live data from NASA...
          </div>
        ) : data.length === 0 ? (
          <div style={{ textAlign:'center', padding:32, color: t.muted, fontSize:11 }}>
            {search || filterType ? 'No matching events' : 'No disaster data available'}
          </div>
        ) : data.map(d => {
          const c = riskColors[d.riskLevel] || riskColors.Low
          const Icon = iconMap[d.type] || FloodIcon
          return (
            <div key={d.id} onClick={() => onItemClick(d)} style={{
              display:'flex', alignItems:'center', gap:8,
              padding:'6px 8px', borderRadius:6, cursor:'pointer', marginBottom:1,
              transition:'background 0.12s ease',
            }}
              onMouseEnter={e => e.currentTarget.style.background = t.dark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <div style={{
                width:24, height:24, borderRadius:6,
                background:`${c.dot}14`,
                display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
              }}>
                <Icon />
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:11, fontWeight:500, color: t.primary, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', lineHeight:1.3 }}>
                  {d.location}
                </div>
                <div style={{ fontSize:9, color: t.muted, lineHeight:1.3, display:'flex', alignItems:'center', gap:3 }}>
                  <PinIcon />
                  {d.lat.toFixed(2)}, {d.lng.toFixed(2)}
                  {d.daysAgo !== undefined && (
                    <span style={{ color: t.muted }}>· {d.daysAgo}d</span>
                  )}
                </div>
              </div>
              <div style={{
                padding:'1px 5px', borderRadius:999,
                background:`${c.dot}18`,
                color:c.dot, fontSize:9, fontWeight:600, flexShrink:0,
              }}>{d.riskLevel}</div>
            </div>
          )
        })}
      </div>
    </aside>
  )
}
