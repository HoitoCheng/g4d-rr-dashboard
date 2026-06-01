import { riskColors, riskLabels } from '../constants/tokens'

const typeColors = {
  Flood:   '#3B82F6',
  Wildfire: '#F97316',
  Drought: '#EAB308',
}

export default function Legend({ t }) {
  return (
    <div style={{
      position:'absolute', bottom: 48, right: 16, zIndex: 1000,
      padding: '10px 14px', borderRadius: 8,
      background: t.glassSide,
      border: `1px solid ${t.border}`,
      fontSize: 10, lineHeight: 1.8,
      minWidth: 110,
    }}>
      <div style={{ fontWeight: 600, color: t.primary, marginBottom: 4, fontSize: 10 }}>Risk Level</div>
      {riskLabels.map(k => (
        <div key={k} style={{ display:'flex', alignItems:'center', gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: riskColors[k].dot }} />
          <span style={{ color: t.secondary }}>{k}</span>
        </div>
      ))}
      <div style={{ borderTop: `1px solid ${t.border}`, margin:'5px 0 4px' }} />
      <div style={{ fontWeight: 600, color: t.primary, marginBottom: 2, fontSize: 10 }}>Disaster Type</div>
      {Object.entries(typeColors).map(([type, color]) => (
        <div key={type} style={{ display:'flex', alignItems:'center', gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: 2, background: color }} />
          <span style={{ color: t.secondary }}>{type}</span>
        </div>
      ))}
    </div>
  )
}
