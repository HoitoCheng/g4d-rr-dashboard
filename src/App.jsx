import { useState, useMemo, useEffect, useCallback } from 'react'
import { MapContainer, TileLayer, ScaleControl } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

import mockData from './mockData.json'
import { fetchEonetEvents } from './services/eonetService'
import { batchFetchEnvironmental } from './services/environmentalApi'
import { getThemeTokens } from './constants/tokens'
import MapController from './components/MapController'
import DisasterMarker from './components/DisasterMarker'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import StatsBar from './components/StatsBar'
import Legend from './components/Legend'
import DataSourceBadge from './components/DataSourceBadge'
import EnvironmentalPanel from './components/EnvironmentalPanel'
import DroneResponsePanel from './components/DroneResponsePanel'
import DroneRouteLayer from './components/DroneRouteLayer'
import GnssDroneLayer from './components/GnssDroneLayer'
import TweaksPanel from './components/TweaksPanel'
import GnssStationLayer from './components/GnssStationLayer'
import GnssTimeSeriesPanel from './components/GnssTimeSeriesPanel'
import EarlyWarningPanel from './components/EarlyWarningPanel'
import SarGalileoPanel from './components/SarGalileoPanel'
import { MoonIcon, SunIcon, AlertIcon, GpsIcon, GlobeIcon, RadarIcon } from './constants/tokens'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const DS_MOCK = 'mock'
const DS_LIVE = 'live'
const PANEL_GAP = 8
const PANEL_WIDTH = 300

const MODES = [
  { key: 'all',     label: 'Overview' },
  { key: 'gnss',    label: 'GNSS' },
  { key: 'drone',   label: 'Drones' },
  { key: 'env',     label: 'Environment' },
]

export default function App() {
  const prefersDark = typeof window !== 'undefined'
    ? window.matchMedia('(prefers-color-scheme: dark)').matches
    : true
  const [darkMode, setDarkMode] = useState(prefersDark)
  const [search, setSearch] = useState('')
  const clearSelected = useCallback(() => setSelectedId(null), [])
  const [filterType, setFilterType] = useState('')
  const [flyTo, setFlyTo] = useState(null)
  const [dataSource, setDataSource] = useState(DS_LIVE)
  const [liveData, setLiveData] = useState([])
  const [lastUpdated, setLastUpdated] = useState(null)
  const [loading, setLoading] = useState(false)
  const [liveError, setLiveError] = useState(null)
  const [challengeMode, setChallengeMode] = useState('all')
  const [selectedId, setSelectedId] = useState(null)
  const [tweaksDensity, setTweaksDensity] = useState('comfortable')
  const [tweaksGlass, setTweaksGlass] = useState(82)
  const [tweaksAnim, setTweaksAnim] = useState('normal')
  const [showTimeSeries, setShowTimeSeries] = useState(false)
  const [showEarlyWarning, setShowEarlyWarning] = useState(false)
  const [showSarPanel, setShowSarPanel] = useState(false)

  const loadLiveData = useCallback(async () => {
    setLoading(true)
    setLiveError(null)
    try {
      const data = await fetchEonetEvents(90)
      setLiveData(data)
      setLastUpdated(new Date().toLocaleTimeString())
      setLiveFailed(false)
      if (data.length > 0) {
        const coords = data.map(d => ({ id: d.id, lat: d.lat, lng: d.lng }))
        batchFetchEnvironmental(coords).then(envResults => {
          if (envResults.length > 0) {
            const envMap = {}
            envResults.forEach(r => { envMap[r.id] = r.env })
            setLiveData(prev => prev.map(d => ({ ...d, ...(envMap[d.id] || {}) })))
          }
        }).catch(() => {})
      }
    } catch (err) {
      setLiveError(err.message || 'Failed to load live data')
      setLiveData([])
      setLiveFailed(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (dataSource === DS_LIVE) loadLiveData()
    else setLiveFailed(false)
  }, [dataSource, loadLiveData])

  const [liveFailed, setLiveFailed] = useState(false)
  const activeData = dataSource === DS_LIVE ? liveData : mockData

  const filteredData = useMemo(() => {
    return activeData.filter(d => {
      const matchSearch = !search ||
        d.location.toLowerCase().includes(search.toLowerCase()) ||
        d.type.toLowerCase().includes(search.toLowerCase()) ||
        (d.riskLevel && d.riskLevel.toLowerCase().includes(search.toLowerCase()))
      const matchType = !filterType || d.type === filterType
      return matchSearch && matchType
    })
  }, [search, filterType, activeData])

  const stats = useMemo(() => {
    const s = { High:0, Medium:0, Low:0 }
    filteredData.forEach(d => { if (s[d.riskLevel] !== undefined) s[d.riskLevel]++ })
    return s
  }, [filteredData])

  const handleItemClick = (d) => {
    setFlyTo({ ...d, zoom: 8 })
    setSelectedId(d.id)
  }

  const tileUrl = darkMode
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'

  const tokens = getThemeTokens(darkMode)

  const isGnssMode = challengeMode === 'gnss' || challengeMode === 'all'
  const isDroneMode = challengeMode === 'drone' || challengeMode === 'all'
  const isEnvMode   = challengeMode === 'env'   || challengeMode === 'all'

  // Right-side panel stacking: calculate top offsets
  const rightPanels = []
  if (showEarlyWarning) rightPanels.push('warning')
  if (showTimeSeries) rightPanels.push('timeseries')
  if (showSarPanel) rightPanels.push('sar')

  const getPanelStyle = (index) => {
    if (index === 0) return {}
    // Each panel starts 8px below the previous one (same right edge)
    return { top: 52 + index * (PANEL_GAP + 2) }
  }

  let panelIndex = 0

  return (
    <div style={{ width:'100vw', height:'100vh', background: tokens.bg, position:'relative', overflow:'hidden' }}>
      <MapContainer
        center={[8, 22]} zoom={3.5} minZoom={3} maxZoom={12}
        maxBounds={[[-40, -25], [42, 60]]} maxBoundsViscosity={1.0}
        scrollWheelZoom={true}
        style={{ width:'100%', height:'100%' }} zoomControl={true}
      >
        <TileLayer
          attribution='GNSS: <a href="https://afref.org/">AFREF</a> · <a href="https://www.gsc-europa.eu/">Galileo</a> · <a href="https://www.igs.org/">IGS</a> · Disasters: <a href="https://eonet.gsfc.nasa.gov/">NASA EONET</a> · <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url={tileUrl} key={tileUrl}
        />
        <ScaleControl position="bottomleft" imperial={false} />

        {filteredData.map(d => <DisasterMarker key={d.id} data={d} selected={selectedId === d.id} />)}

        {isDroneMode && (
          <>
            <DroneRouteLayer data={filteredData} t={tokens} />
            <GnssDroneLayer data={filteredData} t={tokens} visible={true} />
          </>
        )}

        {isGnssMode && (
          <GnssStationLayer t={tokens} visible={true} />
        )}

        <MapController flyTo={flyTo} />
      </MapContainer>

      <DataSourceBadge
        source={dataSource}
        onToggle={() => setDataSource(s => s === DS_MOCK ? DS_LIVE : DS_MOCK)}
        loading={loading} error={liveError}
        eventCount={activeData.length} onRetry={loadLiveData} t={tokens}
        lastUpdated={lastUpdated} onRefresh={loadLiveData} liveFailed={liveFailed}
      />

      <Header
        stats={stats} t={tokens} onToggle={() => setDarkMode(v => !v)}
        MoonIcon={MoonIcon} SunIcon={SunIcon}
        dataSource={dataSource} eventCount={filteredData.length}
        challengeMode={challengeMode} onModeChange={setChallengeMode}
        modes={MODES}
        extraActions={
          <div style={{ display:'flex', gap:3 }}>
            <button onClick={() => setShowEarlyWarning(v => !v)} style={{
              padding:'3px 7px', borderRadius:5, fontSize:9, cursor:'pointer',
              display:'flex', alignItems:'center', gap:3,
              background: showEarlyWarning ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.06)',
              border: '1px solid ' + (showEarlyWarning ? 'rgba(239,68,68,0.25)' : tokens.border),
              color: showEarlyWarning ? '#EF4444' : tokens.primary,
              fontWeight: showEarlyWarning ? 600 : 400,
            }}><AlertIcon size={10} /> Early Warning</button>
            <button onClick={() => setShowTimeSeries(v => !v)} style={{
              padding:'3px 7px', borderRadius:5, fontSize:9, cursor:'pointer',
              display:'flex', alignItems:'center', gap:3,
              background: showTimeSeries ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.06)',
              border: '1px solid ' + (showTimeSeries ? 'rgba(59,130,246,0.25)' : tokens.border),
              color: tokens.primary,
            }}><GpsIcon size={10} /> Time Series</button>
            <button onClick={() => setShowSarPanel(v => !v)} style={{
              padding:'3px 7px', borderRadius:5, fontSize:9, cursor:'pointer',
              display:'flex', alignItems:'center', gap:3,
              background: showSarPanel ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.06)',
              border: '1px solid ' + (showSarPanel ? 'rgba(239,68,68,0.25)' : tokens.border),
              color: tokens.primary,
            }}><RadarIcon size={10} /> SAR</button>
          </div>
        }
      />

      <Sidebar
        data={filteredData} onItemClick={handleItemClick}
        search={search} onSearchChange={v => { setSearch(v); clearSelected(); }}
        filterType={filterType} onFilterChange={v => { setFilterType(v); clearSelected(); }}
        t={tokens} dataSource={dataSource} loading={loading}
      />

      {isEnvMode && (
        <EnvironmentalPanel data={filteredData} t={tokens}
          style={challengeMode === 'all' ? { left: 508, bottom: 44 } : undefined}
        />
      )}

      {isDroneMode && (
        <DroneResponsePanel data={filteredData} t={tokens}
          onClose={() => setChallengeMode('env')}
          style={challengeMode === 'all' ? { left: 295 } : undefined}
        />
      )}

      {showEarlyWarning && (
        <EarlyWarningPanel t={tokens} onClose={() => setShowEarlyWarning(false)}
          style={getPanelStyle(panelIndex++)}
        />
      )}

      {showTimeSeries && (
        <GnssTimeSeriesPanel t={tokens} onClose={() => setShowTimeSeries(false)}
          style={getPanelStyle(panelIndex++)}
        />
      )}

      {showSarPanel && (
        <SarGalileoPanel t={tokens} onClose={() => setShowSarPanel(false)}
          style={getPanelStyle(panelIndex++)}
        />
      )}

      <StatsBar data={filteredData} t={tokens} dataSource={dataSource} />
      <Legend t={tokens} />

      <TweaksPanel
        density={tweaksDensity} onDensityChange={setTweaksDensity}
        glass={tweaksGlass} onGlassChange={setTweaksGlass}
        anim={tweaksAnim} onAnimChange={setTweaksAnim} t={tokens}
      />

      <style>{`
        @keyframes ripple-expand {
          0%   { transform: scale(0.5); opacity: 0.6; }
          100% { transform: scale(2.5); opacity: 0; }
        }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .leaflet-popup-content-wrapper { border-radius: 10px !important; box-shadow: 0 8px 32px rgba(0,0,0,0.5) !important; }
        .leaflet-popup-tip { box-shadow: none !important; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${tokens.scrollBg}; border-radius: 999px; }
      `}</style>
    </div>
  )
}
