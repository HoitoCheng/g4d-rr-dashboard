export default function DataSourceBadge({ source, onToggle, loading, error, eventCount, onRetry, t, lastUpdated, onRefresh, liveFailed }) {
  const isLive = source === 'live'
  return (
    <div style={{
      position:'absolute', top: 52, right: 12, zIndex: 1000,
      padding: '6px 12px', borderRadius: 4,
      background: 'rgba(18,22,36,0.7)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      border: '1px solid rgba(141,141,141,0.2)',
      fontSize: 9, color: 'rgba(255,255,255,0.5)',
      display:'flex', alignItems:'center', gap: 8,
    }}>
      <span style={{
        width: 6, height: 6, borderRadius: '50%',
        background: isLive ? '#22C55E' : '#EAB308',
        boxShadow: isLive ? '0 0 6px rgba(34,197,94,0.5)' : '0 0 6px rgba(234,179,8,0.5)',
      }} />
      <span style={{ color: isLive ? '#22C55E' : '#EAB308', fontWeight:500 }}>{isLive ? 'LIVE' : 'MOCK'}</span>
      <span style={{ opacity: 0.3 }}>|</span>
      <span>{eventCount} events</span>
      {isLive && lastUpdated && <span style={{ opacity: 0.3 }}>· {lastUpdated}</span>}
      <button onClick={onToggle} style={{
        padding:'2px 6px', borderRadius: 3, fontSize: 9,
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(141,141,141,0.2)',
        color: 'rgba(255,255,255,0.65)', cursor:'pointer',
      }}>
        {isLive ? 'Mock' : 'Live'}
      </button>
      {isLive && (
        <button onClick={onRefresh} disabled={loading} style={{
          padding:'2px 6px', borderRadius: 3, fontSize: 9,
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(141,141,141,0.2)',
          color: 'rgba(255,255,255,0.65)', cursor:'pointer',
          opacity: loading ? 0.4 : 1,
        }}>
          {loading ? '...' : '↻'}
        </button>
      )}
      {liveFailed && (
        <button onClick={onRetry} style={{
          padding:'2px 6px', borderRadius: 3, fontSize: 9,
          background: 'rgba(239,68,68,0.1)',
          border: '1px solid rgba(239,68,68,0.2)',
          color: '#EF4444', cursor:'pointer',
        }}>
          Retry
        </button>
      )}
    </div>
  )
}
