import { useEffect, useRef } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { useDisasterStore } from "../stores/disaster";

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  height: 100%;
  color: #3d2f28;
  box-sizing: border-box;
  overflow-y: auto;
  background: white;
  border-radius: 4px;
`;

const SectionTitle = styled.div`
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 2px;
  color: rgba(0, 0, 0, 0.6);
  border-bottom: 1px solid rgba(255, 145, 0, 0.4);
  padding-bottom: 4px;
  margin-bottom: 4px;
  font-weight: 600;
`;

const SatRow = styled.div<{ $visible: boolean }>`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  padding: 3px 6px;
  border-radius: 3px;
  background: ${({ $visible }) =>
    $visible ? "rgba(34, 197, 94, 0.12)" : "rgba(90, 74, 66, 0.08)"};
  color: ${({ $visible }) =>
    $visible ? "#15803d" : "#64748b"};
  font-weight: 500;
  border: 1px solid ${({ $visible }) =>
    $visible ? "rgba(34, 197, 94, 0.2)" : "transparent"};
`;

const StatusDot = styled.div<{ $visible: boolean }>`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: ${({ $visible }) =>
    $visible ? "#22c55e" : "#94a3b8"};
  flex-shrink: 0;
`;

const DOPRow = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  font-size: 12px;
`;

const DOPBox = styled.div`
  text-align: center;
  padding: 4px;
  border-radius: 3px;
  background: rgba(255, 245, 232, 0.7);
  border: 1px solid rgba(234, 88, 12, 0.2);
`;

const DOPValue = styled.div<{ $good: boolean }>`
  font-size: 18px;
  font-weight: 700;
  color: ${({ $good }) => ($good ? "#15803d" : "#c2410c")};
`;

const FixBadge = styled.div<{ $quality: number }>`
  text-align: center;
  padding: 6px 8px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1px;
  background: ${({ $quality }) =>
    $quality >= 4
      ? "rgba(34, 197, 94, 0.15)"
      : $quality >= 2
        ? "rgba(251, 146, 60, 0.15)"
        : "rgba(239, 68, 68, 0.15)"};
  color: ${({ $quality }) =>
    $quality >= 4 ? "#15803d" : $quality >= 2 ? "#c2410c" : "#dc2626"};
  border: 1px solid
    ${({ $quality }) =>
      $quality >= 4
        ? "rgba(34, 197, 94, 0.4)"
        : $quality >= 2
          ? "rgba(251, 146, 60, 0.4)"
          : "rgba(239, 68, 68, 0.4)"};
`;

const Layout = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1 0 290px;
`;

const SatList = styled.div`
  flex: 1 0 130px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;

  &::-webkit-scrollbar {
    width: 3px;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 145, 0, 0.3);
    border-radius: 2px;
  }
`;

const SkyplotCanvas = styled.canvas`
  width: 100%;
  height: 100%;
  min-height: 120px;
`;

export default function GnssPanel() {
  const { t } = useTranslation();
  const gnssStatus = useDisasterStore((s) => s.gnssStatus);
  const gnssLocation = useDisasterStore((s) => s.gnssLocation);
  const fetchGnssStatus = useDisasterStore((s) => s.fetchGnssStatus);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Fetch GNSS status on mount
  useEffect(() => {
    fetchGnssStatus(gnssLocation.lat, gnssLocation.lng);
    const interval = setInterval(() => {
      const store = useDisasterStore.getState();
      store.fetchGnssStatus(store.gnssLocation.lat, store.gnssLocation.lng);
    }, 15000);
    return () => clearInterval(interval);
  }, [fetchGnssStatus, gnssLocation.lat, gnssLocation.lng]);

  // Draw skyplot
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gnssStatus) return;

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
    const r = Math.min(w, h) / 2 - 8;

    ctx.clearRect(0, 0, w, h);
    if (!Number.isFinite(r) || r <= 0) return;

    // Background
    ctx.fillStyle = "rgba(255, 245, 232, 0.5)";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Concentric rings (10°, 30°, 50°, 70°, 90°)
    for (let i = 1; i <= 4; i++) {
      const ringR = (r * i) / 4;
      ctx.strokeStyle = `rgba(234, 88, 12, ${0.15 + i * 0.05})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();

      // Elevation label
      ctx.fillStyle = "#64748b";
      ctx.font = "9px monospace";
      ctx.textAlign = "left";
      ctx.fillText(`${90 - i * 20}°`, cx + ringR + 2, cy + 3);
    }

    // Cardinal directions
    ctx.fillStyle = "#3d2f28";
    ctx.font = "600 10px monospace";
    ctx.textAlign = "center";
    ctx.fillText("N", cx, cy - r - 2);
    ctx.fillText("E", cx + r + 2, cy);
    ctx.fillText("S", cx, cy + r + 10);
    ctx.fillText("W", cx - r - 2, cy);

    // Plot satellites
    for (const sat of gnssStatus.satellites) {
      // Azimuth: 0=N, clockwise. Elevation: 90=center, 0=edge
      const angleRad = ((sat.azimuth - 90) * Math.PI) / 180;
      const dist = r * (1 - Math.max(0, Math.min(1, sat.elevation / 90)));
      const sx = cx + dist * Math.cos(angleRad);
      const sy = cy + dist * Math.sin(angleRad);

      // Skip if outside
      if (sx < 0 || sx > w || sy < 0 || sy > h) continue;

      ctx.beginPath();
      ctx.arc(sx, sy, sat.visible ? 4 : 2, 0, Math.PI * 2);

      if (sat.visible) {
        ctx.fillStyle = "rgba(34, 197, 94, 0.8)";
        ctx.strokeStyle = "rgba(34, 197, 94, 0.4)";
        ctx.lineWidth = 1;
      } else {
        ctx.fillStyle = "rgba(100, 100, 100, 0.5)";
        ctx.strokeStyle = "rgba(100, 100, 100, 0.2)";
        ctx.lineWidth = 0.5;
      }
      ctx.fill();
      ctx.stroke();

      // Label
      if (sat.visible) {
        ctx.fillStyle = "#3d2f28";
        ctx.font = "600 8px monospace";
        ctx.textAlign = "center";
        ctx.fillText(sat.id, sx, sy - 6);
      }
    }
  }, [gnssStatus]);

  if (!gnssStatus) {
    return (
      <Container>
        <SectionTitle>{t("gnss.constellation")}</SectionTitle>
        <div style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#64748b",
          fontSize: 12,
          fontWeight: 500,
        }}>
          {t("gnss.acquiring")}
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <SectionTitle>
        {t("gnss.galileoGnss")} &middot; {Math.abs(gnssLocation.lat).toFixed(1)}&deg;{gnssLocation.lat < 0 ? "S" : "N"},{" "}
        {Math.abs(gnssLocation.lng).toFixed(1)}&deg;{gnssLocation.lng < 0 ? "W" : "E"}
      </SectionTitle>

      <Layout>
        {/* Skyplot */}

        <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
          <SectionTitle>{t("gnss.skyplot")}</SectionTitle>
          <div style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <SkyplotCanvas ref={canvasRef} />
          </div>
        </div>

        {/* DOP */}
        <div style={{ flexShrink: 0 }}>
          <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 4 }}>
            <SectionTitle style={{ margin: 0 }}>{t("gnss.dop")}</SectionTitle>
            <div style={{ flex: 1 }} />
            <FixBadge $quality={gnssStatus.fixQuality} style={{ padding: "3px 8px", fontSize: 11 }}>
              {gnssStatus.fixType} &middot; {gnssStatus.visibleCount}/{gnssStatus.totalCount}
            </FixBadge>
          </div>
          <DOPRow>
            <DOPBox>
              <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>{t("gnss.gdop")}</div>
              <DOPValue $good={gnssStatus.gdop < 3}>{gnssStatus.gdop.toFixed(1)}</DOPValue>
            </DOPBox>
            <DOPBox>
              <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>{t("gnss.pdop")}</div>
              <DOPValue $good={gnssStatus.pdop < 3}>{gnssStatus.pdop.toFixed(1)}</DOPValue>
            </DOPBox>
            <DOPBox>
              <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>{t("gnss.hdop")}</div>
              <DOPValue $good={gnssStatus.hdop < 2}>{gnssStatus.hdop.toFixed(1)}</DOPValue>
            </DOPBox>
          </DOPRow>
        </div>
      </Layout>

      <SectionTitle>
        {t("gnss.satellites")}
        <span style={{ float: "right", fontWeight: "normal", fontSize: 12 }}>
          {t("gnss.visible")}: {gnssStatus.visibleCount}
        </span>
      </SectionTitle>

      <SatList>
        {gnssStatus.satellites.slice(0, 16).map((sat) => (
          <SatRow key={sat.id} $visible={sat.visible}>
            <StatusDot $visible={sat.visible} />
            <span style={{ minWidth: 60 }}>{sat.name.substring(0, 10)}</span>
            <span style={{ minWidth: 40, textAlign: "right" }}>
              {sat.elevation.toFixed(0)}&deg;
            </span>
            <span style={{ minWidth: 40, textAlign: "right" }}>
              {sat.azimuth.toFixed(0)}&deg;
            </span>
            <span style={{ flex: 1, textAlign: "right" }}>
              {sat.signalStrength > 0 ? `${sat.signalStrength} dB` : "---"}
            </span>
          </SatRow>
        ))}
      </SatList>
    </Container>
  );
}
