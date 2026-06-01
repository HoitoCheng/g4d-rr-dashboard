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
      {time.toLocaleDateString('en-US', { month:'short', day:'numeric' })}
      {' '}
      {time.toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit', second:'2-digit', hour12: false })}
    </span>
  )
}

export default function Header({ stats, t, onToggle, MoonIcon, SunIcon, dataSource, eventCount, challengeMode, onModeChange, modes, extraActions }) {
  return (
    <header style={{
      position:'absolute', top:0, left:0, right:0, zIndex:1000, height:44,
      display:'flex', alignItems:'center',
      padding:'0 12px', gap: 12,
      background: t.glassBg,
      borderBottom: `1px solid ${t.border}`,
      fontSize: 11,
    }}>
      <div style={{ fontWeight:700, fontSize:13, color: t.primary, display:'flex', alignItems:'center', gap:6 }}>
        <SatelliteIcon />
        G4D-RR
        <span style={{ fontSize:8, fontWeight:400, opacity:0.5, display:'none', display:'inline' }}>
          GNSS Disaster Risk Reduction
        </span>
      </div>

      {/* Challenge modes */}
      <div style={{ display:'flex', gap:3 }}>
        {modes.map(m => {
          const active = m.key === challengeMode
          return (
            <button key={m.key} onClick={() => onModeChange(m.key)} style={{
              padding:'3px 8px', borderRadius:5,
              border: active ? `1px solid ${t.border}` : '1px solid transparent',
              background: active ? (t.dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)') : 'transparent',
              color: active ? t.primary : t.muted,
              cursor:'pointer', fontSize:10, fontWeight: active ? 600 : 400,
              transition:'all 0.12s',
            }}>
              {m.label}
            </button>
          )
        })}
      </div>

      {/* Extra action buttons */}
      {extraActions}

      <div style={{ flex:1 }} />

      <RealTimeClock />

      {/* Risk stats */}
      {riskLabels.map(r => (
        <div key={r} style={{ display:'flex', alignItems:'center', gap:3 }}>
          <div style={{ width:6, height:6, borderRadius:'50%', background: riskColors[r].dot, opacity:0.7 }} />
          <span style={{ color: t.muted, fontSize:10 }}>{r}: <strong style={{ color: t.primary, fontWeight:700 }}>{stats[r] || 0}</strong></span>
        </div>
      ))}

      {dataSource === 'live' && (
        <div style={{
          padding:'2px 6px', borderRadius:4, fontSize:9,
          background: 'rgba(34,197,94,0.12)', color: '#22C55E',
        }}>
          NASA EONET · {eventCount}
        </div>
      )}

      <button onClick={onToggle} style={{
        background:'none', border:`1px solid ${t.border}`, borderRadius:6,
        padding:'3px 7px', cursor:'pointer', color: t.primary, fontSize:10,
        display:'flex', alignItems:'center', gap:4,
      }}>
        {t.dark ? <SunIcon /> : <MoonIcon />}
      </button>
    </header>
  )
}
