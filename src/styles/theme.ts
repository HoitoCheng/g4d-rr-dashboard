/**
 * Design tokens — colors, spacing, radius
 * Centralized to avoid hardcoded hex values scattered across components.
 */

export const colors = {
  // Core palette
  orange: "#ea580c",
  orangeLight: "#ff9100",
  orangeBorder: "rgba(255, 145, 0, 0.3)",
  orangeShadow: "rgba(255, 103, 21, 0.12)",
  gold: "#fdb961",
  cream: "rgba(255, 245, 232, 0.65)",
  creamBright: "rgba(255, 245, 232, 0.9)",
  orangeGlow: "rgba(234, 88, 12, 0.8)",
  orangeFade: "rgba(234, 88, 12, 0.6)",

  // Semantic colors
  red: "#ef4444",
  blue: "#3b82f6",
  blueDark: "#2563eb",
  cyan: "#06b6d4",
  green: "#10b981",
  amber: "#f59e0b",
  orangeWarn: "#f97316",
  gray: "#64748b",
  violet: "#8b5cf6",

  // Text
  textPrimary: "#5a4a42",
  textSecondary: "#94a3b8",
  textMuted: "rgba(0, 0, 0, 0.35)",
  textOnDark: "rgba(255, 245, 232, 0.75)",

  // Map / 3D
  mapBg: "#26282a",
  gridCell: "#6f6f6f",
  gridSection: "#7fe5a8",
  starFill: "#bdcfff",
  starShadow: "rgba(48, 97, 219, 0.5)",

  // Card
  cardBg: "rgba(255, 245, 232, 0.65)",
  cardBorder: "rgba(255, 145, 0, 0.3)",
} as const;

export const spacing = {
  xs: "4px",
  sm: "8px",
  md: "12px",
  lg: "15px",
  xl: "20px",
} as const;

export const radius = "4px";
