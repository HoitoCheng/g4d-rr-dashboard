import { useMemo, useState } from 'react'
import { getActiveAlerts, getAfricaRegionAnalysis, getAfrefStations } from '../services/afrefGnssService'
import { AlertIcon, GpsIcon, GlobeIcon, TargetIcon } from '../constants/tokens'

const SEVERITY_COLORS = {
  critical: { color: '#EF4444', bg: 'rgba(239,68,68,0.08)', label: 'CRITICAL' },
  warning:  { color: '#F97316', bg: 'rgba(249,115,22,0.08)', label: 'WARNING' },
  advisory: { color: '#EAB308', bg: 'rgba(234,179,8,0.08)', label: 'ADVISORY' },
}

const HAZARD_INFO = {
  coastal_erosion: { icon: 'CE', desc: 'Vertical displacement indicates coastal subsidence. Risk of saltwater intrusion and infrastructure damage.' },
  volcanic:        { icon: 'VO', desc: 'Positive vertical displacement suggests magmatic intrusion. Requires InSAR cross-validation.' },
  landslide:       { icon: 'LS', desc: 'Downward acceleration on slope indicates potential landslide activation during rainy season.' },
  seismic:         { icon: 'SE', desc: 'Crustal deformation monitoring for seismic hazard assessment along active faults.' },
  flooding:        { icon: 'FL', desc: 'Subsidence in floodplain areas reduces drainage capacity, exacerbating flood risk.' },
  tectonic:        { icon: 'TE', desc: 'Ongoing tectonic deformation within East African Rift system.' },
}

export default function EarlyWarningPanel({ t, onClose, style: styleProp }) {
  const [activeTab, setActiveTab] = useState('alerts')
  const alerts = useMemo(() => getActiveAlerts(), [])
  const regionAnalysis = useMemo(() => getAfricaRegionAnalysis(), [])
  const allStations = useMemo(() => getAfrefStations(), [])

  const riskSummary = useMemo(() => {
    const c = { critical: 0, warning: 0, advisory: 0, stable: 0 }
    alerts.forEach(a => {
      const severity = Math.abs(a.velUp) >= 4 ? 'critical' : Math.abs(a.velUp) >= 3 ? 'warning' : 'advisory'
      c[severity]++
    })
    c.stable = allStations.length - alerts.length
    return c
  }, [alerts, allStations])

  return (
    <div style={{
      position: 'absolute', top: 52, right: 10, zIndex: 1000, ...(styleProp || {}),
      color: t.primary,
      width: 300, maxHeight: 'calc(100vh - 140px)', overflowY: 'auto',
      padding: 10, borderRadius: 4,
      background: "rgba(18,22,36,0.7)",
      backdropFilter: "blur(12px)",
      WebkitBackdropFilter: "blur(12px)",
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      border: `1px solid ${t.border}`,
      fontSize: 10, lineHeight: 1.5,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <AlertIcon size={12} />
          <span style={{ fontWeight: 700, fontSize: 11 }}>GNSS Early Warning</span>
        </div>
        {onClose && <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color: t.muted, fontSize: 13 }}>✕</button>}
      </div>

      {/* Summary bar */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
        <div style={{ flex: 1, padding: '3px 0', borderRadius: 4, textAlign: 'center', background: 'rgba(239,68,68,0.08)' }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#EF4444' }}>{riskSummary.critical}</div>
          <div style={{ fontSize: 10, opacity: 0.6 }}>Critical</div>
        </div>
        <div style={{ flex: 1, padding: '3px 0', borderRadius: 4, textAlign: 'center', background: 'rgba(249,115,22,0.08)' }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#F97316' }}>{riskSummary.warning}</div>
          <div style={{ fontSize: 10, opacity: 0.6 }}>Warning</div>
        </div>
        <div style={{ flex: 1, padding: '3px 0', borderRadius: 4, textAlign: 'center', background: 'rgba(234,179,8,0.08)' }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#EAB308' }}>{riskSummary.advisory}</div>
          <div style={{ fontSize: 10, opacity: 0.6 }}>Advisory</div>
        </div>
        <div style={{ flex: 1, padding: '3px 0', borderRadius: 4, textAlign: 'center', background: 'rgba(34,197,94,0.08)' }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#22C55E' }}>{riskSummary.stable}</div>
          <div style={{ fontSize: 10, opacity: 0.6 }}>Stable</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 2, marginBottom: 6 }}>
        {[
          { key: 'alerts', label: `Alerts (${alerts.length})` },
          { key: 'regions', label: `Regions (${regionAnalysis.zones.length})` },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
            flex: 1, padding: '3px 0', borderRadius: 4, fontSize: 10,
            background: activeTab === tab.key ? 'rgba(59,130,246,0.12)' : 'transparent',
            border: activeTab === tab.key ? '1px solid rgba(59,130,246,0.2)' : '1px solid transparent',
            color: activeTab === tab.key ? '#3B82F6' : t.muted,
            cursor: 'pointer', fontWeight: activeTab === tab.key ? 600 : 400,
          }}>{tab.label}</button>
        ))}
      </div>

      {/* Alerts tab */}
      {activeTab === 'alerts' && (
        <div>
          {alerts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 16, fontSize: 10, opacity: 0.5 }}>
              No active alerts. All GNSS stations within normal range.
            </div>
          ) : (
            alerts.map(a => {
              const sev = Math.abs(a.velUp) >= 4 ? 'critical' : Math.abs(a.velUp) >= 3 ? 'warning' : 'advisory'
              const style = SEVERITY_COLORS[sev]
              const hazard = HAZARD_INFO[a.hazard] || { icon: '--', desc: '' }
              return (
                <div key={a.id} style={{
                  padding: '5px 7px', marginBottom: 4, borderRadius: 5,
                  background: style.bg,
                  border: `1px solid ${style.color}20`,
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                      <GpsIcon size={10} />
                      <span style={{ fontWeight: 700, fontSize: 10, fontFamily: 'monospace' }}>{a.id}</span>
                      <span style={{ fontSize: 10, opacity: 0.6 }}>{a.name}, {a.country}</span>
                    </div>
                    <span style={{
                      padding: '1px 5px', borderRadius: 3, fontSize: 10, fontWeight: 700,
                      background: `${style.color}15`, color: style.color,
                    }}>{style.label}</span>
                  </div>
                  <div style={{ marginTop: 3, fontSize: 10, display: 'flex', gap: 8 }}>
                    <span>Vertical: <strong style={{ color: style.color }}>{a.velUp} mm/yr</strong></span>
                    <span>Hazard: {hazard.icon} {a.hazard.replace(/_/g, ' ')}</span>
                  </div>
                  <div style={{ fontSize: 10, opacity: 0.5, marginTop: 2 }}>{hazard.desc}</div>
                  <div style={{ fontSize: 10, opacity: 0.55, marginTop: 2 }}>
                    Last episode: {a.lastEpisode || 'N/A'} · Threshold: {a.alertThreshold} mm/yr
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}

      {/* Regions tab */}
      {activeTab === 'regions' && (
        <div>
          <div style={{ fontSize: 10, opacity: 0.5, marginBottom: 6 }}>
            GNSS network: {regionAnalysis.totalStations} stations · {regionAnalysis.countries.length} African countries
          </div>
          {regionAnalysis.zones.map(zone => (
            <div key={zone.id} style={{
              padding: '5px 7px', marginBottom: 4, borderRadius: 5,
              borderLeft: `2px solid ${Math.abs(zone.avgVerticalVelocity) >= 2.5 ? '#EF4444' : Math.abs(zone.avgVerticalVelocity) >= 1 ? '#EAB308' : '#22C55E'}`,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600, fontSize: 10 }}>{zone.name}</span>
                <span style={{
                  fontSize: 10, fontWeight: 700,
                  color: Math.abs(zone.avgVerticalVelocity) >= 2.5 ? '#EF4444' : Math.abs(zone.avgVerticalVelocity) >= 1 ? '#EAB308' : '#22C55E',
                  fontFamily: 'monospace',
                }}>
                  {zone.avgVerticalVelocity > 0 ? '+' : ''}{zone.avgVerticalVelocity} mm/yr avg
                </span>
              </div>
              <div style={{ fontSize: 10, opacity: 0.6 }}>{zone.countries.join(' · ')}</div>
              <div style={{ fontSize: 10, opacity: 0.5, marginTop: 2 }}>{zone.description}</div>
              <div style={{ fontSize: 10, marginTop: 2, display: 'flex', gap: 8 }}>
                <span>Pop: {zone.population}</span>
                <span>Stations: {zone.stations}</span>
                <span style={{ color: zone.stationsAtRisk > 0 ? '#EF4444' : '#22C55E' }}>
                  At risk: {zone.stationsAtRisk}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ fontSize: 7, textAlign: 'center', marginTop: 6, opacity: 0.4 }}>
        GNSS · AFREF · IGS · Real-time PPP
      </div>
    </div>
  )
}
