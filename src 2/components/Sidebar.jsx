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
      position:'absolute', top:52, left:0, zIndex:1100,
      width:280, height:'calc(100vh - 52px - 48px)',
      display:'flex', flexDirection:'column',
      background: 'rgba(18,22,36,0.75)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderRight: '1px solid rgba(141,141,141,0.2)',
    }}>
      {/* Search and filters */}
      <div style={{ padding:'10px 10px 0', borderBottom: '1px solid rgba(141,141,141,0.15)', paddingBottom:10 }}>
        <div style={{
          display:'flex', alignItems:'center', gap:6,
          padding:'6px 10px', borderRadius:4,
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(141,141,141,0.15)',
          marginBottom:8,
        }}>
          <span style={{ color: 'rgba(255,255,255,0.3)', display:'flex' }}><SearchIcon /></span>
          <input placeholder="Search disasters..." value={search} onChange={e => onSearchChange(e.target.value)}
            style={{
              flex:1, background:'none', border:'none', outline:'none',
              fontSize:11, color: '#fff',
              '::placeholder': { color: 'rgba(255,255,255,0.3)' },
            }}
          />
        </div>
        <div style={{ display:'flex', gap:4 }}>
          {filters.map(f => {
            const active = f.key === filterType || (f.key === '' && !filterType)
            return (
              <button key={f.key} onClick={() => onFilterChange(f.key)} style={{
                flex:1, padding:'4px 0', borderRadius:4,
                border: active ? '1px solid rgba(94,158,255,0.3)' : '1px solid transparent',
                background: active ? 'rgba(94,158,255,0.1)' : 'transparent',
                cursor:'pointer', fontSize:10, fontWeight:500,
                color: active ? '#5E9EFF' : 'rgba(255,255,255,0.4)',
                display:'flex', alignItems:'center', justifyContent:'center', gap:3,
              }}>
                {f.Icon && <f.Icon />}
                {f.label}
                <span style={{
                  display:'inline-flex', alignItems:'center', justifyContent:'center',
                  minWidth:14, height:12, borderRadius:999,
                  background: active ? 'rgba(94,158,255,0.2)' : 'rgba(255,255,255,0.05)',
                  fontSize:9, padding:'0 3px',
                  color: active ? '#5E9EFF' : 'rgba(255,255,255,0.4)',
                }}>{f.count}</span>
              </button>
            )
          })}
        </div>
        {dataSource === 'live' && (
          <div style={{ marginTop:6, fontSize:9, color: 'rgba(255,255,255,0.4)', display:'flex', alignItems:'center', gap:4 }}>
            <span style={{
              width:5, height:5, borderRadius:'50%',
              background: loading ? '#EAB308' : '#22C55E',
              boxShadow: loading ? '0 0 6px rgba(234,179,8,0.5)' : '0 0 6px rgba(34,197,94,0.5)',
              display:'inline-block',
            }} />
            {loading ? 'Fetching live data...' : `NASA EONET · ${data.length} Africa events`}
          </div>
        )}
      </div>

      {/* List */}
      <div style={{ flex:1, overflowY:'auto', padding:'4px 6px 30px' }}>
        {loading ? (
          <div style={{ textAlign:'center', padding:32, color: 'rgba(255,255,255,0.4)', fontSize:11 }}>
            <div style={{ marginBottom:8 }}>
              <span style={{
                display:'inline-block', width:16, height:16, borderRadius:'50%',
                border:'2px solid rgba(255,255,255,0.06)',
                borderTopColor: '#5E9EFF',
                animation:'datav-spin 0.8s linear infinite',
              }} />
            </div>
            Loading live data...
          </div>
        ) : data.length === 0 ? (
          <div style={{ textAlign:'center', padding:32, color: 'rgba(255,255,255,0.4)', fontSize:11 }}>
            {search || filterType ? 'No matching events' : 'No disaster data available'}
          </div>
        ) : data.map((d, i) => {
          const c = riskColors[d.riskLevel] || riskColors.Low
          const Icon = iconMap[d.type] || FloodIcon
          return (
            <div key={d.id} onClick={() => onItemClick(d)} style={{
              position:'relative',
              display:'flex', alignItems:'center', gap:8,
              padding:'7px 8px', margin: '2px 0',
              borderRadius:4, cursor:'pointer',
              border: '1px solid transparent',
              transition:'all 0.2s ease',
            }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(94,158,255,0.06)';
                e.currentTarget.style.borderColor = 'rgba(94,158,255,0.15)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.borderColor = 'transparent';
              }}
            >
              <div style={{
                width:26, height:26, borderRadius:4,
                background:`${c.dot}15`,
                display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
              }}>
                <Icon />
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:11, fontWeight:500, color: '#fff', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', lineHeight:1.3 }}>
                  {d.location}
                </div>
                <div style={{ fontSize:9, color: 'rgba(255,255,255,0.4)', lineHeight:1.3, display:'flex', alignItems:'center', gap:3 }}>
                  <PinIcon />
                  {d.lat.toFixed(2)}, {d.lng.toFixed(2)}
                  {d.daysAgo !== undefined && (
                    <span>· {d.daysAgo}d</span>
                  )}
                </div>
              </div>
              <div style={{
                padding:'1px 6px', borderRadius:3,
                background:`${c.dot}15`,
                color:c.dot, fontSize:9, fontWeight:500, flexShrink:0,
              }}>{d.riskLevel}</div>
            </div>
          )
        })}
      </div>
    </aside>
  )
}
