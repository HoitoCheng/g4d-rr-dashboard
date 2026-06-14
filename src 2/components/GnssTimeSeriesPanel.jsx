import { useState, useMemo } from 'react'
import { getStationTimeSeries, getAfrefStations } from '../services/afrefGnssService'
import { ChartIcon, GpsIcon, AlertIcon } from '../constants/tokens'

/**
 * GNSS Displacement Time Series Panel
 * 
 * Shows 24-month displacement history for selected AFREF station.
 * Three components: East, North, Vertical (Up).
 * Enables anomaly detection and trend analysis.
 */

function MiniChart({ data, dataKey, color, label, unit = 'mm', height = 60 }) {
  const values = data.map(d => d[dataKey])
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1

  const latest = values[values.length - 1]
  const trend = values[values.length - 1] - values[0]
  const accelerating = values.length > 6 && 
    Math.abs(values[values.length - 1] - values[values.length - 7]) > 
    Math.abs(values[6] - values[0]) * 1.5

  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginBottom: 3 }}>
        <span style={{ fontWeight: 600, color }}>{label} ({dataKey.toUpperCase()})</span>
        <span style={{ opacity: 0.6 }}>
          {latest > 0 ? '+' : ''}{latest.toFixed(1)}{unit}
          <span style={{ marginLeft: 4 }}>
            (trend: {trend > 0 ? '+' : ''}{trend.toFixed(1)}{unit})
          </span>
        </span>
      </div>
      <div style={{ height, position: 'relative', marginBottom: 2 }}>
        <svg width="100%" height={height} viewBox={`0 0 ${data.length} ${height}`} preserveAspectRatio="none">
          {/* Grid lines */}
          {[0.25, 0.5, 0.75].map(f => (
            <line key={f} x1={0} y1={height * (1 - f)} x2={data.length} y2={height * (1 - f)}
              stroke="rgba(255,255,255,0.06)" strokeWidth="0.3" />
          ))}
          {/* Data line */}
          <polyline
            fill="none"
            stroke={color}
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={values.map((v, i) => `${i},${height * (1 - (v - min) / range)}`).join(' ')}
          />
          {/* Fill */}
          <polyline
            fill={color}
            fillOpacity="0.08"
            stroke="none"
            points={`0,${height} ${values.map((v, i) => `${i},${height * (1 - (v - min) / range)}`).join(' ')} ${data.length - 1},${height}`}
          />
        </svg>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 7, opacity: 0.4 }}>
        <span>{data[0].month}</span>
        <span>{data[data.length - 1].month}</span>
      </div>
      {accelerating && (
        <div style={{ fontSize: 10, color: '#EF4444', marginTop: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
          <AlertIcon size={8} /> Accelerating displacement detected
        </div>
      )}
    </div>
  )
}

export default function GnssTimeSeriesPanel({ t, onClose, style: styleProp }) {
  const [selectedStation, setSelectedStation] = useState('LAGO')
  const stations = useMemo(() => getAfrefStations(), [])
  const timeSeries = useMemo(() => getStationTimeSeries(selectedStation, 24), [selectedStation])

  const vColor = timeSeries
    ? (Math.abs(timeSeries.trend.up) >= 4 ? '#EF4444'
      : Math.abs(timeSeries.trend.up) >= 2.5 ? '#F97316'
      : Math.abs(timeSeries.trend.up) >= 1 ? '#EAB308'
      : '#22C55E')
    : '#22C55E'

  return (
    <div style={{
      position: 'absolute', top: 52, right: 10, zIndex: 1000, ...(styleProp || {}),
      color: t.primary,
      width: 260, maxHeight: 'calc(100vh - 140px)', overflowY: 'auto',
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
          <GpsIcon size={12} />
          <span style={{ fontWeight: 700, fontSize: 11 }}>GNSS Displacement</span>
          <span style={{ fontSize: 10, opacity: 0.4 }}>mm</span>
        </div>
        {onClose && <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: t.muted, fontSize: 13 }}>✕</button>}
      </div>

      <div style={{ fontSize: 10, opacity: 0.5, marginBottom: 6 }}>
        24-month GNSS time series from AFREF permanent stations
      </div>

      {/* Station selector */}
      <div style={{ display: 'flex', gap: 2, marginBottom: 8, flexWrap: 'wrap' }}>
        {stations.filter(s => s.risk !== 'stable' || s.id === selectedStation).slice(0, 12).map(st => (
          <button key={st.id} onClick={() => setSelectedStation(st.id)} style={{
            padding: '2px 5px', borderRadius: 3, fontSize: 10, fontFamily: 'monospace',
            background: selectedStation === st.id ? (st.alertActive ? 'rgba(239,68,68,0.15)' : 'rgba(59,130,246,0.12)') : 'transparent',
            border: selectedStation === st.id 
              ? `1px solid ${st.alertActive ? 'rgba(239,68,68,0.3)' : 'rgba(59,130,246,0.2)'}`
              : '1px solid transparent',
            color: selectedStation === st.id ? (st.alertActive ? '#EF4444' : '#3B82F6') : t.muted,
            cursor: 'pointer', fontWeight: selectedStation === st.id ? 600 : 400,
          }}>
            {st.id} {st.alertActive ? '⚠' : ''}
          </button>
        ))}
      </div>

      {timeSeries && (
        <div style={{
          padding: '6px 8px', borderRadius: 5, marginBottom: 6,
          background: `${vColor}10`,
          border: `1px solid ${vColor}25`,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontWeight: 700, fontSize: 11 }}>{timeSeries.station.name}</span>
              <span style={{ fontSize: 10, opacity: 0.5, marginLeft: 4 }}>{timeSeries.station.country}</span>
            </div>
            <div style={{
              padding: '1px 5px', borderRadius: 3, fontSize: 10, fontWeight: 600,
              background: `${vColor}15`, color: vColor,
              fontFamily: 'monospace',
            }}>
              {timeSeries.trend.up > 0 ? '+' : ''}{timeSeries.trend.up.toFixed(1)} mm/yr
            </div>
          </div>
          <div style={{ fontSize: 10, opacity: 0.6, textTransform: 'capitalize' }}>
            Hazard: {timeSeries.hazard} · Risk: {timeSeries.risk}
          </div>
        </div>
      )}

      {timeSeries && (
        <div>
          <MiniChart data={timeSeries.data} dataKey="east" label="East-West" color="#3B82F6" />
          <MiniChart data={timeSeries.data} dataKey="north" label="North-South" color="#8B5CF6" />
          <MiniChart data={timeSeries.data} dataKey="up" label="Vertical" color={vColor} />
          <MiniChart data={timeSeries.data} dataKey="horizontal" label="Total Horizontal" color="#06B6D4" />
        </div>
      )}

      <div style={{ fontSize: 7, textAlign: 'center', marginTop: 4, opacity: 0.4 }}>
        AFREF · IGS Combined Solution · PPP Processing
      </div>
    </div>
  )
}
