export default function DataSourceBadge({ source, onToggle, loading, error, eventCount, onRetry, t, lastUpdated, onRefresh, liveFailed }) {
  const isLive = source === 'live'

  return (
    <div style={{
      position:'absolute', top: 56, left: 292, zIndex: 1000,
      display:'flex', flexDirection:'column', alignItems:'flex-end', gap: 4,
    }}>
      <div style={{display:'flex', alignItems:'center', gap: 6}}>
        <button onClick={onToggle} style={{
          display:'flex', alignItems:'center', gap: 6,
          padding: '5px 10px', borderRadius: 6,
          background: t.glassBg,
          border: `1px solid ${isLive ? 'rgba(34,197,94,0.3)' : t.border}`,
          cursor: 'pointer', fontSize: 10, fontWeight: 500,
          color: isLive ? '#22C55E' : t.muted,
          transition: 'all 0.15s ease',
        }}>
          <span style={{
            width: 7, height: 7, borderRadius: '50%',
            background: loading ? '#EAB308' : (isLive ? '#22C55E' : '#6B7280'),
            animation: loading ? 'spin 1s linear infinite' : 'none',
          }} />
          {loading ? 'Loading...' : (isLive ? 'NASA EONET' : 'Mock Data')}
          {eventCount > 0 && !loading && (
            <span style={{
              background: isLive ? 'rgba(34,197,94,0.12)' : 'rgba(156,163,175,0.12)',
              color: isLive ? '#22C55E' : t.muted,
              borderRadius: 999, padding: '0 5px', fontSize: 10,
            }}>{eventCount}</span>
          )}
        </button>
        {isLive && onRefresh && (
          <button onClick={onRefresh} style={{
            width: 28, height: 28, borderRadius: 6,
            background: t.inputBg, border: `1px solid ${t.border}`,
            cursor: 'pointer', fontSize: 14, color: t.muted,
            display:'flex', alignItems:'center', justifyContent:'center',
          }} title="Refresh data">↻</button>
        )}
      </div>

      {liveFailed && !loading && (
        <div style={{fontSize: 10, color: '#EAB308', paddingRight: 4}}>
          ⚠ Showing fallback data
        </div>
      )}
      {lastUpdated && !loading && (
        <div style={{fontSize: 10, color: t.muted, opacity: 0.5, paddingRight: 4}}>
          ↻ {lastUpdated}
        </div>
      )}

      {error && (
        <div style={{
          padding:'4px 8px', borderRadius:6, background:'rgba(239,68,68,0.1)',
          border:'1px solid rgba(239,68,68,0.2)', fontSize:9, color:'#EF4444', maxWidth:200,
        }}>
          {error}
          <button onClick={onRetry} style={{
            background:'transparent', border:'none', color:'#EF4444', fontWeight:600,
            cursor:'pointer', textDecoration:'underline', marginLeft:4, fontSize:9,
          }}>Retry</button>
        </div>
      )}
    </div>
  )
}
