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

// Professional icons
export const RadarIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 1 1-9-9"/><path d="M20 12a8 8 0 1 1-8-8"/><circle cx="12" cy="12" r="3"/><path d="M12 9v3l2 2" opacity="0.6"/>
  </svg>
)

export const DroneIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><path d="M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3" opacity="0.4"/>
  </svg>
)

export const GlobeIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" opacity="0.3"/>
  </svg>
)

export const GpsIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a10 10 0 1 0 10 10"/><path d="M12 6a6 6 0 1 0 6 6"/><circle cx="12" cy="12" r="2" fill="currentColor"/>
  </svg>
)

export const ChartIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 3v18h18"/><path d="M7 16l4-8 4 4 4-6"/>
  </svg>
)

export const TargetIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2" fill="currentColor"/>
  </svg>
)

export const AlertIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>
  </svg>
)

export const ShipIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 21c2-1 4-1 6 0s4 1 6 0 4-1 6 0"/><path d="M12 3v12"/><path d="M9 6l3-3 3 3" opacity="0.5"/><path d="M6 15l6-4 6 4" opacity="0.7"/>
  </svg>
)

export const PersonIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/>
  </svg>
)

export const PlaneIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>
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

export const MODE_ICONS = {
  all:   GlobeIcon,
  env:   ChartIcon,
  drone: DroneIcon,
  gnss:  GpsIcon,
}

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
