import { useMemo, useState } from 'react'
import { getSarBeacons, getRescuePlan, getSarCoverage } from '../services/sarGalileoService'
import { RadarIcon, ShipIcon, PersonIcon, PlaneIcon, AlertIcon, TargetIcon } from '../constants/tokens'

const BEACON_ICONS = { EPIRB: ShipIcon, PLB: PersonIcon, ELT: PlaneIcon }
const BEACON_COLORS = { EPIRB: '#EF4444', PLB: '#F97316', ELT: '#8B5CF6' }

export default function SarGalileoPanel({ t, onClose, style: styleProp }) {
  const [activeTab, setActiveTab] = useState('beacons')
  const sarData = useMemo(() => ({ ...getSarBeacons(), rescue: getRescuePlan(), coverage: getSarCoverage() }), [])
  const { beacons, active, rescue } = sarData

  return (
    <div style={{
      position:'absolute', top: 52, right: 10, zIndex: 1000, ...(styleProp || {}),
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
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
        <div style={{ display:'flex', alignItems:'center', gap:4 }}>
          <RadarIcon size={14} />
          <span style={{ fontWeight:700, fontSize:11, color: '#EF4444' }}>Galileo SAR</span>
          <span style={{ fontSize:8, opacity:0.4 }}>Cospas-Sarsat</span>
        </div>
        {onClose && <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color: t.muted, fontSize:13 }}>✕</button>}
      </div>

      <div style={{
        padding:'5px 7px', borderRadius:5, marginBottom:7,
        background: 'rgba(59,130,246,0.08)', border:'1px solid rgba(59,130,246,0.15)',
        fontSize:8,
      }}>
        <strong>Galileo SAR</strong>: Only GNSS constellation with dedicated Search and Rescue payload. Detects Cospas-Sarsat distress beacons globally with Return Link Service (RLS) acknowledgement.
      </div>

      <div style={{ display:'flex', gap:6, marginBottom:6 }}>
        <div style={{ flex:1, padding:'4px 6px', borderRadius:4, background:'rgba(239,68,68,0.08)', textAlign:'center' }}>
          <div style={{ fontSize:16, fontWeight:700, color:'#EF4444' }}>{active.length}</div>
          <div style={{ fontSize:8, opacity:0.6 }}>Active Beacons</div>
        </div>
        <div style={{ flex:1, padding:'4px 6px', borderRadius:4, background:'rgba(249,115,22,0.08)', textAlign:'center' }}>
          <div style={{ fontSize:16, fontWeight:700, color:'#F97316' }}>{rescue.totalPeople}</div>
          <div style={{ fontSize:8, opacity:0.6 }}>People at Risk</div>
        </div>
        <div style={{ flex:1, padding:'4px 6px', borderRadius:4, background:'rgba(34,197,94,0.08)', textAlign:'center' }}>
          <div style={{ fontSize:16, fontWeight:700, color:'#22C55E' }}>{sarData.satellitesWithSAR}</div>
          <div style={{ fontSize:8, opacity:0.6 }}>SAR Sats Active</div>
        </div>
      </div>

      <div style={{ display:'flex', gap:2, marginBottom:6 }}>
        {[
          { key:'beacons', label:`Beacons (${active.length})` },
          { key:'rescue',  label:`Rescue Plan (${rescue.plans.length})` },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
            flex:1, padding:'3px 0', borderRadius:4, fontSize:9,
            background: activeTab === tab.key ? 'rgba(59,130,246,0.12)' : 'transparent',
            border: activeTab === tab.key ? '1px solid rgba(59,130,246,0.2)' : '1px solid transparent',
            color: activeTab === tab.key ? '#3B82F6' : t.muted, cursor:'pointer', fontWeight: activeTab === tab.key ? 600 : 400,
          }}>{tab.label}</button>
        ))}
      </div>

      {activeTab === 'beacons' && (
        <div>
          {beacons.filter(b => b.status !== 'resolved').map(b => {
            const BIcon = BEACON_ICONS[b.type]
            const bColor = BEACON_COLORS[b.type]
            return (
              <div key={b.id} style={{
                display:'flex', gap:6, padding:'5px 6px', marginBottom:3, borderRadius:5,
                background: b.status === 'active' ? 'rgba(239,68,68,0.03)' : 'rgba(255,255,255,0.02)',
                border: b.status === 'active' ? `1px solid ${bColor}20` : '1px solid transparent',
              }}>
                <div style={{ color: bColor, display:'flex', alignItems:'center', flexShrink:0 }}>
                  {BIcon ? <BIcon size={14} /> : <AlertIcon size={14} />}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:'flex', justifyContent:'space-between' }}>
                    <span style={{ fontWeight:600, fontSize:9, color: t.primary }}>{b.name}</span>
                    <span style={{
                      fontSize:7, fontWeight:600, padding:'1px 4px', borderRadius:3,
                      background: b.status === 'active' ? 'rgba(239,68,68,0.12)' : 'rgba(234,179,8,0.12)',
                      color: b.status === 'active' ? '#EF4444' : '#EAB308',
                    }}>{b.status.toUpperCase()}</span>
                  </div>
                  <div style={{ fontSize:8, color: t.muted, textTransform:'capitalize' }}>
                    {b.distress.replace(/_/g, ' ')} · {b.people} people
                  </div>
                  <div style={{ display:'flex', gap:4, marginTop:3, alignItems:'center' }}>
                    <div style={{ height:2, flex:1, borderRadius:2, background:'rgba(255,255,255,0.05)', overflow:'hidden' }}>
                      <div style={{
                        width:`${b.signalStrength * 100}%`, height:'100%', borderRadius:2,
                        background: b.signalStrength > 0.7 ? '#22C55E' : b.signalStrength > 0.4 ? '#EAB308' : '#EF4444',
                      }} />
                    </div>
                    <span style={{ fontSize:7, opacity:0.4 }}>{Math.round(b.signalStrength * 100)}% SNR</span>
                  </div>
                  {b.status === 'active' && (
                    <div style={{ fontSize:7, color:'#F97316', marginTop:2, display:'flex', alignItems:'center', gap:3 }}>
                      <span>Galileo SAR relayed</span>
                      <span>·</span>
                      <span>ETA {b.timeToRescue}min</span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {activeTab === 'rescue' && (
        <div>
          <div style={{ display:'flex', gap:6, marginBottom:5, fontSize:8 }}>
            <span style={{ opacity:0.6 }}>Deployed: <strong style={{ color:'#22C55E' }}>{rescue.assetsDeployed}</strong></span>
            <span style={{ opacity:0.6 }}>Standby: <strong style={{ color:'#EAB308' }}>{rescue.assetsStandby}</strong></span>
          </div>
          {rescue.plans.map((plan, i) => {
            const pColor = plan.priority === 'CRITICAL' ? '#EF4444' : plan.priority === 'HIGH' ? '#F97316' : '#EAB308'
            return (
              <div key={i} style={{
                padding:'4px 6px', marginBottom:3, borderRadius:4,
                background: plan.priority === 'CRITICAL' ? 'rgba(239,68,68,0.04)' : 'transparent',
                borderLeft: `2px solid ${pColor}`,
              }}>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:9 }}>
                  <span style={{ fontWeight:600, color: t.primary }}>{plan.beaconId}</span>
                  <span style={{ color: pColor, fontWeight:600, fontSize:8 }}>{plan.priority}</span>
                </div>
                <div style={{ fontSize:8, color: t.muted }}>
                  {plan.nearestAsset} · {plan.assetHub}
                </div>
                <div style={{ fontSize:8, color:'#22C55E', display:'flex', alignItems:'center', gap:3 }}>
                  <TargetIcon size={10} />
                  <span>ETA {plan.estimatedArrival}min · {plan.people} pax</span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div style={{ fontSize:7, textAlign:'center', marginTop:6, opacity:0.25 }}>
        Galileo SAR/GNSS · Cospas-Sarsat MEOSAR · Return Link Service
      </div>
    </div>
  )
}
