import { useEffect, useRef } from "react";
import styled from "styled-components";
import { useDisasterStore } from "../stores/disaster";
import type { GnssStatus, GnssSatellite } from "@/services/gnssService";
import { SpinEmoji } from "./emojiAnimations";

/* ─── Shared card styling ─── */

const Card = styled.div`
  position: relative;
  background: rgba(255, 245, 232, 0.65);
  border: 1px solid rgba(255, 145, 0, 0.3);
  padding: 15px;
  backdrop-filter: blur(4px);
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  pointer-events: auto;
  z-index: 9999;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s ease;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 12px;
    height: 12px;
    border-top: 2px solid #ea580c;
    border-left: 2px solid #ea580c;
    transition: all 0.3s ease;
    pointer-events: none;
  }
  &::after {
    content: "";
    position: absolute;
    bottom: 0;
    right: 0;
    width: 12px;
    height: 12px;
    border-bottom: 2px solid #ea580c;
    border-right: 2px solid #ea580c;
    transition: all 0.3s ease;
    pointer-events: none;
  }
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(255, 103, 21, 0.12);
  }
  &:hover::before,
  &:hover::after {
    width: 100%;
    height: 100%;
    opacity: 0.5;
  }
`;

const CardTitle = styled.div`
  font-size: 20px;
  font-weight: 700;
  color: #5a4a42;
  margin-bottom: 10px;
  padding-left: 10px;
  border-left: 4px solid #fdb961;
  display: flex;
  justify-content: space-between;
  align-items: center;

  span {
    font-size: 13px;
    color: rgba(0, 0, 0, 0.4);
    font-weight: normal;
  }
`;

/* ─── Floating left panel ─── */

const FloatingPanel = styled.div`
  position: absolute;
  top: 100px;
  left: 12px;
  bottom: 100px;
  width: 420px;
  background: rgba(255, 245, 232, 0.65);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 145, 0, 0.25);
  border-radius: 8px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  pointer-events: auto;
  overflow: hidden;
  z-index: 9999;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(255, 103, 21, 0.12);
  }
`;

/* ─── Colors ─── */

const CONSTEL_COLORS: Record<string, string> = {
  Galileo: "#42A5F5", GPS: "#66BB6A", BeiDou: "#EF5350",
};
const CONSTEL_LABELS: Record<string, string> = {
  Galileo: "Galileo", GPS: "GPS", BeiDou: "BeiDou",
};
const DOT_COLORS: Record<string, string> = {
  Galileo: "#EA580C", GPS: "#22C55E", BeiDou: "#EAB308",
};

function LeftPanel({ status }: { status: GnssStatus }) {
  const items = Object.entries(CONSTEL_COLORS).map(([name, color]) => {
    const cnt = status.satellites.filter((s: GnssSatellite) => s.constellation === name && s.visible).length;
    const tot = status.satellites.filter((s: GnssSatellite) => s.constellation === name).length;
    return { name, color, cnt, tot };
  });

  const ranges = [
    { label: "<30", min: 0, max: 30, color: "#6ee7b7" },
    { label: "30-35", min: 30, max: 35, color: "#a7f3d0" },
    { label: "35-40", min: 35, max: 40, color: "#fde68a" },
    { label: "40-45", min: 40, max: 45, color: "#fdba74" },
    { label: ">45", min: 45, max: 100, color: "#f97316" },
  ];
  const visible = status.satellites.filter((s: GnssSatellite) => s.visible);
  const avgSignal = visible.length
    ? (visible.reduce((s: number, sat: GnssSatellite) => s + sat.signalStrength, 0) / visible.length).toFixed(1) : "—";

  return (
    <FloatingPanel>
      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 12, paddingLeft: 10, borderLeft: "4px solid #fdb961", color: "#5a4a42", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
        <SpinEmoji>🛰️</SpinEmoji> GNSS Satellite Data
        <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: "normal" }}>{status.visibleCount}/{status.totalCount} · HDOP {status.hdop.toFixed(1)}</span>
      </div>

      {/* Constellation */}
      <div style={{ fontSize: 15, fontWeight: 600, color: "rgba(90,74,66,0.65)", marginBottom: 6, flexShrink: 0 }}>Constellation Stats</div>
      <div style={{ display: "flex", gap: 6, marginBottom: 12, flexShrink: 0 }}>
        {items.map(({ name, color, cnt, tot }) => (
          <div key={name} style={{ flex: 1, background: "rgba(255,245,232,0.5)", borderRadius: 6, padding: "8px 6px", textAlign: "center" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5, fontSize: 15, fontWeight: 600, color: "#5a4a42" }}>
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: color, flexShrink: 0 }} />{CONSTEL_LABELS[name]}
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#5a4a42" }}>{cnt}<span style={{ fontSize: 13, color: "#94a3b8" }}>/{tot}</span></div>
          </div>
        ))}
      </div>

      {/* Signal */}
      <div style={{ fontSize: 15, fontWeight: 600, color: "rgba(90,74,66,0.65)", marginBottom: 6, flexShrink: 0 }}>Signal Strength · Avg {avgSignal} dBm</div>
      <div style={{ display: "flex", gap: 5, marginBottom: 12, flexShrink: 0 }}>
        {ranges.map((r) => {
          const count = visible.filter((s: GnssSatellite) => s.signalStrength >= r.min && s.signalStrength < r.max).length;
          const pct = visible.length ? (count / visible.length) * 100 : 0;
          return (
            <div key={r.label} style={{ flex: 1, textAlign: "center" }}>
              <div style={{ height: 6, background: "rgba(0,0,0,0.04)", borderRadius: 3, overflow: "hidden", marginBottom: 2 }}>
                <div style={{ width: `${pct}%`, height: "100%", background: r.color, borderRadius: 3 }} />
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>{r.label}</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#5a4a42" }}>{count}</div>
            </div>
          );
        })}
      </div>

      {/* DOP */}
      <div style={{ fontSize: 15, fontWeight: 600, color: "rgba(90,74,66,0.65)", marginBottom: 6, flexShrink: 0 }}>Positioning Quality</div>
      <div style={{ display: "flex", gap: 6, marginBottom: 12, flexShrink: 0 }}>
        {(["gdop", "pdop", "hdop"] as const).map((key) => {
          const val = status[key];
          const good = key === "hdop" ? val < 2 : val < 3;
          return (
            <div key={key} style={{ flex: 1, textAlign: "center", padding: "6px 0", background: "rgba(255,245,232,0.4)", borderRadius: 4 }}>
              <div style={{ fontSize: 12, color: "#94a3b8", textTransform: "uppercase" }}>{key}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: good ? "#22c55e" : "#ea580c" }}>{val.toFixed(1)}</div>
            </div>
          );
        })}
        <div style={{ flex: 1, textAlign: "center", padding: "6px 0", background: "rgba(255,245,232,0.4)", borderRadius: 4 }}>
          <div style={{ fontSize: 12, color: "#94a3b8" }}>FIX</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: status.fixQuality >= 4 ? "#22c55e" : status.fixQuality >= 2 ? "#eab308" : "#ea580c" }}>{status.fixType}</div>
        </div>
      </div>

      {/* Satellite List */}
      <div style={{ fontSize: 15, fontWeight: 600, color: "rgba(90,74,66,0.65)", marginBottom: 6, flexShrink: 0, display: "flex", justifyContent: "space-between" }}>
        <span>Satellite List</span>
        <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: "normal" }}>Name · Elev · Azim · Signal</span>
      </div>
      <div style={{ flex: 1, overflowY: "auto", minHeight: 0 }}>
        {status.satellites.map((sat: GnssSatellite) => {
          const color = DOT_COLORS[sat.constellation] || "#888";
          return (
            <div key={sat.id} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 6px", borderBottom: "1px solid rgba(0,0,0,0.03)", fontSize: 13, opacity: sat.visible ? 1 : 0.3 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, flexShrink: 0 }} />
              <span style={{ minWidth: 45, fontWeight: 500, color: "#5a4a42" }}>{sat.name.substring(0, 7)}</span>
              <span style={{ color, fontSize: 12, minWidth: 30 }}>{CONSTEL_LABELS[sat.constellation]}</span>
              <span style={{ flex: 1, textAlign: "right", color: "#94a3b8", fontSize: 12 }}>{sat.elevation.toFixed(0)}°</span>
              <span style={{ minWidth: 28, textAlign: "right", color: "#94a3b8", fontSize: 12 }}>{sat.azimuth.toFixed(0)}°</span>
              <span style={{ minWidth: 24, textAlign: "right", fontWeight: 600, fontSize: 12, color: sat.signalStrength > 40 ? "#22c55e" : "#ea580c" }}>{sat.signalStrength > 0 ? sat.signalStrength : "—"}</span>
              <span style={{ fontSize: 12 }}>{sat.visible ? "✓" : "—"}</span>
            </div>
          );
        })}
      </div>
    </FloatingPanel>
  );
}

/* ─── Skyplot Card (unchanged) ─── */

function SkyplotCard({ status }: { status: GnssStatus }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !status) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.scale(dpr, dpr);
    const w = rect.width;
    const h = rect.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) / 2 - 10;

    ctx.clearRect(0, 0, w, h);
    if (!Number.isFinite(r) || r <= 0) return;

    // Pure white background
    ctx.fillStyle = "#fdf6ef";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Concentric rings
    for (let i = 1; i <= 4; i++) {
      const ringR = (r * i) / 4;
      ctx.strokeStyle = `rgba(90, 74, 66, ${0.25 + i * 0.1})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(90, 74, 66, 0.6)";
      ctx.font = "10px monospace";
      ctx.textAlign = "left";
      ctx.fillText(`${90 - i * 20}°`, cx + ringR + 2, cy + 4);
    }

    // Cardinal direction labels
    ctx.fillStyle = "rgba(90, 74, 66, 0.8)";
    ctx.font = "11px monospace";
    ctx.textAlign = "center";
    ctx.fillText("N", cx, cy - r - 2);
    ctx.fillText("E", cx + r + 3, cy + 4);
    ctx.fillText("S", cx, cy + r + 12);
    ctx.fillText("W", cx - r - 3, cy + 4);

    for (const sat of status.satellites) {
      const angleRad = ((sat.azimuth - 90) * Math.PI) / 180;
      const dist = r * (1 - Math.max(0, Math.min(1, Math.abs(sat.elevation) / 90)));
      const sx = cx + dist * Math.cos(angleRad);
      const sy = cy + dist * Math.sin(angleRad);

      if (sx < 0 || sx > w || sy < 0 || sy > h) continue;

      ctx.beginPath();
      ctx.arc(sx, sy, sat.visible ? 4.5 : 2, 0, Math.PI * 2);

      if (sat.visible) {
        const col = DOT_COLORS[sat.constellation] || "#22c55e";
        ctx.fillStyle = col;
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1.5;
      } else {
        ctx.fillStyle = "rgba(90, 74, 66, 0.5)";
        ctx.strokeStyle = "rgba(90, 74, 66, 0.3)";
        ctx.lineWidth = 0.5;
      }
      ctx.fill();
      ctx.stroke();

      if (sat.visible && sat.elevation > 30) {
        ctx.fillStyle = "rgba(90, 74, 66, 0.7)";
        ctx.font = "8px monospace";
        ctx.textAlign = "center";
        ctx.fillText(sat.id, sx, sy - 7);
      }
    }
  }, [status]);

  return (
    <div style={{ position: "absolute", right: 12, top: 100, width: 340, height: 380, zIndex: 9999 }}>
      <Card style={{ height: "100%", background: "rgba(255, 245, 232, 0.8)" }}>
        <CardTitle>
          <SpinEmoji>🛰️</SpinEmoji> Polar Skyplot
          <span>ELEVATION / AZIMUTH</span>
        </CardTitle>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
          <div style={{ flex: 1, minHeight: 0, position: "relative" }}>
            <canvas ref={canvasRef} style={{ width: "100%", height: "100%", minHeight: 120 }} />
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 18, marginTop: 6, flexShrink: 0 }}>
            <span style={{ fontSize: 12, color: "#94a3b8", display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e", display: "inline-block" }} /> Visible
            </span>
            <span style={{ fontSize: 12, color: "#94a3b8", display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "rgba(90,74,66,0.25)", display: "inline-block" }} /> Masked
            </span>
            <span style={{ fontSize: 12, color: "#94a3b8" }}>
              GDOP: <strong style={{ color: status.gdop < 3 ? "#22c55e" : "#ea580c" }}>{status.gdop.toFixed(1)}</strong>
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ─── Main export ─── */

export default function GnssModules() {
  const gnssStatus = useDisasterStore((s) => s.gnssStatus);
  const gnssError = useDisasterStore((s) => s.gnssError);

  if (!gnssStatus) {
    return (
      <div style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: "rgba(0,0,0,0.25)",
        fontSize: 14,
        pointerEvents: "none",
        gap: 8,
      }}>
        {gnssError ? (
          <span style={{ color: "#ef4444", fontSize: 12 }}>{gnssError}</span>
        ) : (
          <><SpinEmoji>🛰️</SpinEmoji> Fetching satellite data...</>
        )}
      </div>
    );
  }

  return (
    <>
      <LeftPanel status={gnssStatus} />
      <SkyplotCard status={gnssStatus} />
    </>
  );
}
