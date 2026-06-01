import { useState, useEffect } from 'react'
import { SatelliteIcon } from '../constants/tokens'

const riskLabels = ['High', 'Medium', 'Low']
const riskColors = {
  High:  { dot: '#EF4444' },
  Medium: { dot: '#EAB308' },
  Low:   { dot: '#22C55E' },
}


function RealTimeClock() {
  const [time, setTime] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <span style={{ fontSize: 13, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
      {time.toLocaleDateString('en-US', { month:'short', day:'numeric' })} {time.toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit', hour12: false })}
    </span>
  )
}

export default function Header({ stats, onToggle, t, MoonIcon, SunIcon, dataSource, eventCount, challengeMode, onModeChange, modes }) {
  return (
    <header style={{
      position:'absolute', top:0, left:0, right:0, zIndex:1000, height:52,
      display:'flex', alignItems:'center', justifyContent:'space-between',
      padding:'0 16px',
      background: t.glassBg,
      borderBottom: `1px solid ${t.border}`,
      backdropFilter: 'blur(16px)',
    }}>
      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
        <div style={{ width:28, height:28, borderRadius:8, background:'rgba(94,106,210,0.12)', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <SatelliteIcon />
        </div>
        <div>
          <div style={{ fontSize:13, fontWeight:600, color: t.primary, lineHeight:1.2 }}>G4D-RR</div>
          <div style={{ fontSize:9, color: t.muted, lineHeight:1.2 }}>GNSS Disaster Risk Dashboard</div>
        </div>
      </div>

      <div style={{ display:'flex', gap:12 }}>
        {riskLabels.map(k => (
          <div key={k} style={{ display:'flex', alignItems:'center', gap:4, fontSize:11 }}>
            <div style={{ width:6, height:6, borderRadius:'50%', background:riskColors[k].dot }} />
            <span style={{ color: t.secondary }}>{k}</span>
            <span style={{ color: t.primary, fontWeight:600 }}>{stats[k]}</span>
          </div>
        ))}
      </div>

      <div style={{ display:'flex', alignItems:'center', gap:4 }}>
        {/* Challenge Mode Toggle */}
        <div style={{
          display:'flex', borderRadius:5, border: `1px solid ${t.border}`,
          overflow:'hidden', marginRight:4,
        }}>
          {modes.map(m => (
            <button key={m.key} onClick={() => onModeChange(m.key)} style={{
              padding: '3px 8px', fontSize: 9, fontWeight: 500, cursor:'pointer',
              border: 'none', borderRight: m.key !== modes[modes.length-1].key ? `1px solid ${t.border}` : 'none',
              background: challengeMode === m.key ? (t.dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)') : 'transparent',
              color: challengeMode === m.key ? t.primary : t.muted,
              whiteSpace: 'nowrap',
            }}>
              {m.label}
            </button>
          ))}
        </div>

        <span style={{ fontSize:9, color: t.muted, marginRight:2 }}>{eventCount}e</span>
        <button onClick={onToggle} style={{
          width:30, height:30, borderRadius:6,
          background: t.inputBg, border: `1px solid ${t.border}`,
          cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center',
          color: t.secondary, transition:'all 0.12s ease',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = t.dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)'; e.currentTarget.style.color = t.primary }}
          onMouseLeave={e => { e.currentTarget.style.background = t.inputBg; e.currentTarget.style.color = t.secondary }}
        >
          {t.dark ? <MoonIcon /> : <SunIcon />}
        </button>
      </div>
    </header>
  )
}
