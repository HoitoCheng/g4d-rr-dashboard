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

const MODES = [
  { key: 'all',     label: 'Overview' },
  { key: 'gnss',    label: 'GNSS' },
  { key: 'drone',   label: 'Drones' },
  { key: 'env',     label: 'Environment' },
]

const PANEL_NONE       = null
const PANEL_EARLY_WARN = 'early_warning'
const PANEL_TIME_SERIES= 'time_series'
const PANEL_SAR        = 'sar'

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
  const [activePanel, setActivePanel] = useState(PANEL_NONE)

  const togglePanel = (panel) => {
    setActivePanel(prev => prev === panel ? PANEL_NONE : panel)
  }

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

  const isGnssMode = challengeMode === 'gnss' || challengeMode === 'all'
  const isDroneMode = challengeMode === 'drone'
  const isEnvMode   = challengeMode === 'env'

  const handleItemClick = (d) => {
    setFlyTo({ ...d, zoom: 8 })
    setSelectedId(d.id)
  }

  const tileUrl = darkMode
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'

  const tokens = getThemeTokens(darkMode)

  return (
    <div style={{
      width:'100vw', height:'100vh',
      background: '#26282a',
      position:'relative',
      overflow:'hidden',
    }}>
      {/* Map glow border */}
      <div className="g4d-map-border" />

      <MapContainer
        center={[8, 22]} zoom={3.5} minZoom={3} maxZoom={12}
        maxBounds={[[-40, -25], [42, 60]]} maxBoundsViscosity={1.0}
        scrollWheelZoom={true}
        style={{ width:'100%', height:'100%', zIndex:1 }} zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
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
            <button onClick={() => togglePanel(PANEL_EARLY_WARN)} style={{
              padding:'3px 8px', borderRadius:4, fontSize:10, cursor:'pointer',
              display:'flex', alignItems:'center', gap:4,
              background: activePanel === PANEL_EARLY_WARN ? 'rgba(239,68,68,0.12)' : 'transparent',
              border: '1px solid ' + (activePanel === PANEL_EARLY_WARN ? 'rgba(239,68,68,0.3)' : 'rgba(141,141,141,0.2)'),
              color: activePanel === PANEL_EARLY_WARN ? '#EF4444' : 'rgba(255,255,255,0.65)',
              fontWeight: activePanel === PANEL_EARLY_WARN ? 600 : 400,
            }}><AlertIcon size={10} /> Early Warning</button>
            <button onClick={() => togglePanel(PANEL_TIME_SERIES)} style={{
              padding:'3px 8px', borderRadius:4, fontSize:10, cursor:'pointer',
              display:'flex', alignItems:'center', gap:4,
              background: activePanel === PANEL_TIME_SERIES ? 'rgba(94,158,255,0.12)' : 'transparent',
              border: '1px solid ' + (activePanel === PANEL_TIME_SERIES ? 'rgba(94,158,255,0.3)' : 'rgba(141,141,141,0.2)'),
              color: activePanel === PANEL_TIME_SERIES ? '#5E9EFF' : 'rgba(255,255,255,0.65)',
            }}><GpsIcon size={10} /> Time Series</button>
            <button onClick={() => togglePanel(PANEL_SAR)} style={{
              padding:'3px 8px', borderRadius:4, fontSize:10, cursor:'pointer',
              display:'flex', alignItems:'center', gap:4,
              background: activePanel === PANEL_SAR ? 'rgba(239,68,68,0.12)' : 'transparent',
              border: '1px solid ' + (activePanel === PANEL_SAR ? 'rgba(239,68,68,0.3)' : 'rgba(141,141,141,0.2)'),
              color: activePanel === PANEL_SAR ? '#EF4444' : 'rgba(255,255,255,0.65)',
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

      {challengeMode === 'all' && (
        <EnvironmentalPanel data={filteredData} t={tokens} />
      )}

      {isDroneMode && (
        <DroneResponsePanel data={filteredData} t={tokens}
          onClose={() => setChallengeMode('all')}
        />
      )}

      {isEnvMode && (
        <EnvironmentalPanel data={filteredData} t={tokens} />
      )}

      {activePanel === PANEL_EARLY_WARN && (
        <EarlyWarningPanel t={tokens} onClose={() => setActivePanel(PANEL_NONE)} />
      )}
      {activePanel === PANEL_TIME_SERIES && (
        <GnssTimeSeriesPanel t={tokens} onClose={() => setActivePanel(PANEL_NONE)} />
      )}
      {activePanel === PANEL_SAR && (
        <SarGalileoPanel t={tokens} onClose={() => setActivePanel(PANEL_NONE)} />
      )}

      <StatsBar data={filteredData} t={tokens} dataSource={dataSource} />
      {activePanel === PANEL_NONE && <Legend t={tokens} />}

      <TweaksPanel
        density={tweaksDensity} onDensityChange={setTweaksDensity}
        glass={tweaksGlass} onGlassChange={setTweaksGlass}
        anim={tweaksAnim} onAnimChange={setTweaksAnim} t={tokens}
      />

      <style>{`
        .leaflet-control-container .leaflet-bottom.leaflet-left { margin-bottom: 44px; z-index: 1001; }
      `}</style>
    </div>
  )
}
