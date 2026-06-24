interface StatsCounterProps {
  value: string;
  label: string;
  color?: string;
  visible: boolean;
}

export default function StatsCounter({
  value,
  label,
  color = "#5E9EFF",
  visible,
}: StatsCounterProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <span
        style={{
          fontFamily: "pmzd",
          fontSize: 36,
          color,
          opacity: visible ? 1 : 0,
          transform: visible ? "scale(1)" : "scale(0.5)",
          transition: "opacity 0.6s ease, transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)",
        }}
      >
        {value}
      </span>
      <span
        style={{
          fontSize: 12,
          color: "rgba(255,255,255,0.45)",
          opacity: visible ? 1 : 0,
          transition: "opacity 0.6s ease 0.2s",
        }}
      >
        {label}
      </span>
    </div>
  );
}
