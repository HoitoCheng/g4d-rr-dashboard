import { useState, useEffect } from 'react'
import { SatelliteIcon, MODE_ICONS } from '../constants/tokens'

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
    <span style={{
      fontSize: 12, fontWeight: 400,
      fontVariantNumeric: 'tabular-nums',
      letterSpacing: '0.04em',
      color: 'rgba(255,255,255,0.5)',
    }}>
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
      background: 'rgba(18,22,36,0.75)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(141, 141, 141, 0.2)',
      fontSize: 11,
    }}>
      {/* sc-datav style logo with gradient */}
      <div style={{
        fontWeight:700, fontSize:13,
        background: 'linear-gradient(135deg, #5E9EFF, #00d4ff)',
        WebkitBackgroundClip:'text',
        WebkitTextFillColor:'transparent',
        display:'flex', alignItems:'center', gap:6,
      }}>
        <SatelliteIcon />
        <span>G4D-RR</span>
      </div>

      {/* Mode buttons - sc-datav transparent style */}
      <div style={{ display:'flex', gap:2 }}>
        {modes.map(m => {
          const active = m.key === challengeMode
          const ModeIcon = MODE_ICONS[m.key]
          return (
            <button key={m.key} onClick={() => onModeChange(m.key)} style={{
              padding:'3px 10px', borderRadius:4,
              display:'flex', alignItems:'center', gap:4,
              background: active ? 'rgba(94,158,255,0.12)' : 'transparent',
              border: active ? '1px solid rgba(94,158,255,0.3)' : '1px solid transparent',
              color: active ? '#5E9EFF' : 'rgba(255,255,255,0.4)',
              cursor:'pointer', fontSize:10, fontWeight: active ? 500 : 400,
            }}>
              {ModeIcon && <ModeIcon />}
              {m.label}
            </button>
          )
        })}
      </div>

      {extraActions}

      <div style={{ flex:1 }} />

      <RealTimeClock />

      {riskLabels.map(r => (
        <div key={r} style={{ display:'flex', alignItems:'center', gap:3 }}>
          <div style={{
            width:6, height:6, borderRadius:'50%',
            background: riskColors[r].dot,
            boxShadow: `0 0 6px ${riskColors[r].dot}`,
          }} />
          <span style={{ color: 'rgba(255,255,255,0.4)', fontSize:10 }}>
            {r}: <strong style={{ color: '#fff', fontWeight:500 }}>{stats[r] || 0}</strong>
          </span>
        </div>
      ))}

      {dataSource === 'live' && (
        <div style={{
          padding:'2px 8px', borderRadius:3, fontSize:9,
          background: 'rgba(34,197,94,0.1)',
          border: '1px solid rgba(34,197,94,0.2)',
          color: '#22C55E',
        }}>
          NASA · {eventCount}
        </div>
      )}

      <button onClick={onToggle} style={{
        background: 'transparent',
        border: '1px solid rgba(141,141,141,0.2)',
        borderRadius:4,
        padding:'3px 7px', cursor:'pointer',
        color: 'rgba(255,255,255,0.5)', fontSize:10,
        display:'flex', alignItems:'center', gap:4,
      }}>
        {t.dark ? <SunIcon /> : <MoonIcon />}
      </button>
    </header>
  )
}
