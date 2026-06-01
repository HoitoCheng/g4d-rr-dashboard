import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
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
import TweaksPanel from './components/TweaksPanel'
import { MoonIcon, SunIcon } from './constants/tokens'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const DS_MOCK = 'mock'
const DS_LIVE = 'live'
const MODES = [
  { key: 'all',   label: 'All' },
  { key: 'env',   label: '🌱 Environment' },
  { key: 'drone', label: '🚁 Drones' },
]

export default function App() {
  // Follow browser/system color scheme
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
  const [tweaksDensity, setTweaksDensity] = useState('comfortable')
  const [tweaksGlass, setTweaksGlass] = useState(82)
  const [tweaksAnim, setTweaksAnim] = useState('normal')
  const [selectedId, setSelectedId] = useState(null)

  const loadLiveData = useCallback(async () => {
    setLoading(true)
    setLiveError(null)
    try {
      const data = await fetchEonetEvents(90)
      setLiveData(data)
      setLastUpdated(new Date().toLocaleTimeString())
      setLiveFailed(false)
      // Fetch real environmental metrics for Africa events
      if (data.length > 0) {
        const coords = data.map(d => ({ id: d.id, lat: d.lat, lng: d.lng }))
        batchFetchEnvironmental(coords).then(envResults => {
          if (envResults.length > 0) {
            const envMap = {}
            envResults.forEach(r => { envMap[r.id] = r.env })
            setLiveData(prev => prev.map(d => ({
              ...d,
              ...(envMap[d.id] || {}),
            })))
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

  // Live = real data only, Mock = curated sample
  const [liveFailed, setLiveFailed] = useState(false)
  const activeData = dataSource === DS_LIVE
    ? liveData
    : mockData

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
    setFlyTo({ ...d })
    setSelectedId(d.id)
  }

  const tileUrl = darkMode
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'

  const tokens = getThemeTokens(darkMode)

  return (
    <div style={{ width:'100vw', height:'100vh', background: tokens.bg, position:'relative', overflow:'hidden' }}>
      <MapContainer
        center={[8, 22]} zoom={3.5} minZoom={3} maxZoom={10}
        maxBounds={[[-40, -25], [42, 60]]} maxBoundsViscosity={1.0}
        scrollWheelZoom={true}
        style={{ width:'100%', height:'100%' }} zoomControl={true}
      >
        <TileLayer
          attribution='<a href="https://eonet.gsfc.nasa.gov/">NASA EONET</a> · <a href="https://www.openstreetmap.org/copyright">OSM</a> · <a href="https://carto.com/">CARTO</a>'
          url={tileUrl} key={tileUrl}
        />
        <ScaleControl position="bottomleft" imperial={false} />
        {filteredData.map(d => <DisasterMarker key={d.id} data={d} selected={selectedId === d.id} />)}
        {(challengeMode === 'drone' || challengeMode === 'all') && (
          <DroneRouteLayer data={filteredData} t={tokens} />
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
      />

      <Sidebar
        data={filteredData} onItemClick={handleItemClick}
        search={search} onSearchChange={v => { setSearch(v); clearSelected(); }}
        filterType={filterType} onFilterChange={v => { setFilterType(v); clearSelected(); }}
        t={tokens} dataSource={dataSource} loading={loading}
      />

      {(challengeMode === 'env' || challengeMode === 'all') && (
        <EnvironmentalPanel data={filteredData} t={tokens} style={challengeMode === 'all' ? { bottom: 300 } : undefined} />
      )}
      {(challengeMode === 'drone' || challengeMode === 'all') && (
        <DroneResponsePanel data={filteredData} t={tokens} onClose={() => setChallengeMode('env')} />
      )}

<StatsBar data={filteredData} t={tokens} dataSource={dataSource} />
      <Legend t={tokens} />

      <style>{`
        @keyframes ripple-expand {
          0%   { transform: scale(0.5); opacity: 0.6; }
          100% { transform: scale(2.5); opacity: 0; }
        }
        .leaflet-popup-content-wrapper { border-radius: 10px !important; box-shadow: 0 8px 32px rgba(0,0,0,0.5) !important; }
        .leaflet-popup-tip { box-shadow: none !important; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${tokens.scrollBg}; border-radius: 999px; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
