import { riskColors, riskLabels } from '../constants/tokens'

const typeColors = {
  Flood:   '#3B82F6',
  Wildfire: '#F97316',
  Drought: '#EAB308',
}

export default function Legend({ t }) {
  return (
    <div style={{
      position:'absolute', bottom: 92, right: 16, zIndex: 1000,
      padding: '12px 16px', borderRadius: 4,
      background: 'rgba(18,22,36,0.7)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      border: '1px solid rgba(141,141,141,0.2)',
      fontSize: 10, lineHeight: 1.8,
      minWidth: 120,
    }}>
      <div style={{ fontWeight: 500, color: '#fff', marginBottom: 4, fontSize: 11 }}>Risk Level</div>
      {riskLabels.map(k => (
        <div key={k} style={{ display:'flex', alignItems:'center', gap: 6 }}>
          <div style={{
            width: 8, height: 8, borderRadius: '50%',
            background: riskColors[k].dot,
            boxShadow: `0 0 6px ${riskColors[k].dot}`,
          }} />
          <span style={{ color: 'rgba(255,255,255,0.65)' }}>{k}</span>
        </div>
      ))}
      <div style={{ borderTop: '1px solid rgba(141,141,141,0.15)', margin:'6px 0 4px' }} />
      <div style={{ fontWeight: 500, color: '#fff', marginBottom: 2, fontSize: 11 }}>Disaster Type</div>
      {Object.entries(typeColors).map(([type, color]) => (
        <div key={type} style={{ display:'flex', alignItems:'center', gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: 1, background: color }} />
          <span style={{ color: 'rgba(255,255,255,0.65)' }}>{type}</span>
        </div>
      ))}
    </div>
  )
}
