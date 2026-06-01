// ── SVG Icons ──
export const SatelliteIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5E6AD2" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a10 10 0 1 0 10 10"/><path d="M12 6a6 6 0 1 0 6 6"/><circle cx="12" cy="12" r="2" fill="#5E6AD2"/>
  </svg>
)

export const FloodIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 15c3.5-3 7-2 10-1s7 2 10-3"/><path d="M2 19c3.5-3 7-2 10-1s7 2 10-3" opacity="0.4"/><path d="M2 11c3.5-3 7-2 10-1s7 2 10-3" opacity="0.3"/>
  </svg>
)

export const FireIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2C12 2 8 6 8 10a4 4 0 0 0 8 0c0-4-4-8-4-8z"/><path d="M12 14c-2 0-3.5 1-3.5 2.5S10 19 12 19s3.5-1 3.5-2.5S14 14 12 14z" opacity="0.5"/>
  </svg>
)

export const SunIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
  </svg>
)

export const MoonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>
)

export const SearchIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
  </svg>
)

export const PinIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
  </svg>
)

// ── Color tokens ──
export const riskColors = {
  High:   { dot: '#EF4444', circle: '#EF4444', radius: 50000 },
  Medium: { dot: '#EAB308', circle: '#EAB308', radius: 20000 },
  Low:    { dot: '#22C55E', circle: null, radius: 0 },
}

export const disasterIcons = {
  Flood:   'FloodIcon',
  Wildfire: 'FireIcon',
  Drought: 'SunIcon',
}

export const riskLabels = ['High', 'Medium', 'Low']

// ── Theme token builder ──
export function getThemeTokens(darkMode) {
  return {
    dark: darkMode,
    bg: darkMode ? '#18191D' : '#F8F9FA',
    glassBg: darkMode ? 'rgba(24,25,29,0.88)' : 'rgba(255,255,255,0.82)',
    glassSide: darkMode ? 'rgba(32,33,38,0.90)' : 'rgba(255,255,255,0.85)',
    border: darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)',
    primary: darkMode ? '#EEF0F2' : '#1A1A2E',
    secondary: darkMode ? '#A8ABB3' : '#64748B',
    muted: darkMode ? '#6B7280' : '#94A3B8',
    inputBg: darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)',
    scrollBg: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
  }
}