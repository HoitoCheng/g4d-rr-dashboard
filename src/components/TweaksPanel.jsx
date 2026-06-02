import { useState } from 'react'

export default function TweaksPanel({ t, density, onDensityChange, glassOpacity, onGlassChange, animSpeed, onAnimSpeedChange }) {
  const [open, setOpen] = useState(false)

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} style={{
        position:'absolute', bottom: 48, right: 16, zIndex: 1001,
        width: 28, height: 28, borderRadius: 6,
        background: t.glassSide, border: `1px solid ${t.border}`,
        cursor:'pointer', fontSize: 13, color: t.muted,
        display:'flex', alignItems:'center', justifyContent:'center',
      }} title="Design tweaks">⚙</button>
    )
  }

  return (
    <div style={{
      position:'absolute', bottom: 48, right: 16, zIndex: 1001,
      padding: '10px 14px', borderRadius: 8, minWidth: 160,
      background: t.glassSide, border: `1px solid ${t.border}`,
      fontSize: 10, lineHeight: 1.8,
      backdropFilter: 'blur(12px)',
    }}>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom: 6 }}>
        <span style={{ fontWeight: 600, color: t.primary, fontSize: 10 }}>Tweaks</span>
        <button onClick={() => setOpen(false)} style={{
          background:'transparent', border:'none', cursor:'pointer',
          color: t.muted, fontSize: 12, padding: 0, lineHeight: 1,
        }}>✕</button>
      </div>

      <div style={{ marginBottom: 4 }}>
        <div style={{ color: t.secondary, fontSize: 10, marginBottom: 2 }}>Density</div>
        <div style={{ display:'flex', gap: 3 }}>
          {['compact','comfortable','spacious'].map(d => (
            <button key={d} onClick={() => onDensityChange(d)} style={{
              flex:1, padding:'2px 0', borderRadius: 4, fontSize: 10,
              border: density === d ? `1px solid ${t.border}` : '1px solid transparent',
              background: density === d ? (t.dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)') : 'transparent',
              color: density === d ? t.primary : t.muted, cursor:'pointer',
            }}>{d[0].toUpperCase()}</button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 4 }}>
        <div style={{ color: t.secondary, fontSize: 10, marginBottom: 2 }}>
          Glass <span style={{ color: t.muted }}>{glassOpacity}%</span>
        </div>
        <input type="range" min={50} max={95} value={glassOpacity}
          onChange={e => onGlassChange(Number(e.target.value))}
          style={{ width:'100%', height: 3, accentColor: '#5E6AD2' }}
        />
      </div>

      <div>
        <div style={{ color: t.secondary, fontSize: 10, marginBottom: 2 }}>Animation</div>
        <div style={{ display:'flex', gap: 3 }}>
          {['normal','fast','off'].map(s => (
            <button key={s} onClick={() => onAnimSpeedChange(s)} style={{
              flex:1, padding:'2px 0', borderRadius: 4, fontSize: 10,
              border: animSpeed === s ? `1px solid ${t.border}` : '1px solid transparent',
              background: animSpeed === s ? (t.dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)') : 'transparent',
              color: animSpeed === s ? t.primary : t.muted, cursor:'pointer',
            }}>{s[0].toUpperCase()}</button>
          ))}
        </div>
      </div>
    </div>
  )
}
