import { useState } from 'react'

export default function TweaksPanel({ t, density, onDensityChange, glass, onGlassChange, anim, onAnimChange }) {
  const [open, setOpen] = useState(false)

  const cardStyle = {
    background: 'rgba(18,22,36,0.7)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    border: '1px solid rgba(141,141,141,0.2)',
    borderRadius: 4,
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} style={{
        position:'absolute', bottom: 48, right: 16, zIndex: 1001,
        width: 28, height: 28, borderRadius: 4,
        ...cardStyle,
        cursor:'pointer', fontSize: 13, color: 'rgba(255,255,255,0.5)',
        display:'flex', alignItems:'center', justifyContent:'center',
      }} title="Design tweaks">⚙</button>
    )
  }

  return (
    <div style={{
      position:'absolute', bottom: 48, right: 16, zIndex: 1001,
      padding: '12px 16px', minWidth: 160,
      ...cardStyle,
      fontSize: 10, lineHeight: 1.8,
    }}>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom: 8 }}>
        <span style={{ fontWeight: 500, color: '#fff', fontSize: 11 }}>Tweaks</span>
        <button onClick={() => setOpen(false)} style={{
          background:'transparent', border:'none', cursor:'pointer',
          color: 'rgba(255,255,255,0.4)', fontSize: 12, padding: 0, lineHeight: 1,
        }}>✕</button>
      </div>

      <div style={{ marginBottom: 6 }}>
        <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: 10, marginBottom: 3 }}>Density</div>
        <div style={{ display:'flex', gap: 3 }}>
          {['compact','comfortable','spacious'].map(d => (
            <button key={d} onClick={() => onDensityChange(d)} style={{
              flex:1, padding:'3px 0', borderRadius: 3, fontSize: 10,
              border: `1px solid ${density === d ? 'rgba(94,158,255,0.3)' : 'transparent'}`,
              background: density === d ? 'rgba(94,158,255,0.12)' : 'transparent',
              color: density === d ? '#5E9EFF' : 'rgba(255,255,255,0.4)',
              cursor:'pointer',
            }}>{d[0].toUpperCase()}</button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 6 }}>
        <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: 10, marginBottom: 3 }}>
          Glass <span style={{ opacity:0.5 }}>{glass}%</span>
        </div>
        <input type="range" min={50} max={95} value={glass}
          onChange={e => onGlassChange(Number(e.target.value))}
          style={{ width:'100%', height: 3, accentColor: '#5E9EFF' }}
        />
      </div>

      <div>
        <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: 10, marginBottom: 3 }}>Animation</div>
        <div style={{ display:'flex', gap: 3 }}>
          {['normal','fast','off'].map(s => (
            <button key={s} onClick={() => onAnimChange(s)} style={{
              flex:1, padding:'3px 0', borderRadius: 3, fontSize: 10,
              border: `1px solid ${anim === s ? 'rgba(94,158,255,0.3)' : 'transparent'}`,
              background: anim === s ? 'rgba(94,158,255,0.12)' : 'transparent',
              color: anim === s ? '#5E9EFF' : 'rgba(255,255,255,0.4)',
              cursor:'pointer',
            }}>{s[0].toUpperCase()}</button>
          ))}
        </div>
      </div>
    </div>
  )
}
