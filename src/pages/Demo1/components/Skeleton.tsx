import styled, { keyframes } from "styled-components";

const shimmer = keyframes`
  0% { background-position: -400px 0; }
  100% { background-position: 400px 0; }
`;

const shimmerDark = (base: string, highlight: string) =>
  `linear-gradient(90deg, ${base} 25%, ${highlight} 37%, ${base} 63%)`;

const SkeletonBase = styled.div`
  background-size: 400px 100%;
  animation: ${shimmer} 1.8s ease-in-out infinite;
  border-radius: 4px;
`;

// --- Card Skeleton ---
const CardWrap = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 15px;
  background: rgba(255, 245, 232, 0.65);
  border: 1px solid rgba(255, 145, 0, 0.18);
  border-radius: 4px;
  gap: 12px;
`;

const TitleBar = styled(SkeletonBase)`
  height: 18px;
  width: 55%;
  background-image: ${shimmerDark("rgba(234,88,12,0.08)", "rgba(234,88,12,0.18)")};
`;

const ChartArea = styled(SkeletonBase)`
  flex: 1;
  min-height: 60px;
  background-image: ${shimmerDark("rgba(255,145,0,0.04)", "rgba(255,145,0,0.1)")};
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 8px;
  border-radius: 6px;
`;

const Bar = styled(SkeletonBase)<{ $h: number }>`
  flex: 1;
  height: ${(p) => p.$h}%;
  background-image: ${shimmerDark("rgba(234,88,12,0.10)", "rgba(234,88,12,0.22)")};
  border-radius: 3px 3px 0 0;
`;

const BarShort = styled(SkeletonBase)<{ $w: number }>`
  height: 10px;
  width: ${(p) => p.$w}%;
  background-image: ${shimmerDark("rgba(234,88,12,0.06)", "rgba(234,88,12,0.14)")};
`;

// --- List Skeleton ---
const ListWrap = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 10px;
  gap: 8px;
`;

const ListItem = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
`;

const ListDot = styled(SkeletonBase)`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
  background-image: ${shimmerDark("rgba(234,88,12,0.12)", "rgba(234,88,12,0.25)")};
`;

const ListLine = styled(SkeletonBase)<{ $w: number }>`
  height: 12px;
  width: ${(p) => p.$w}%;
  background-image: ${shimmerDark("rgba(234,88,12,0.06)", "rgba(234,88,12,0.14)")};
`;

// --- Text Skeleton ---
const TextWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
`;

const TextLine = styled(SkeletonBase)<{ $w: number }>`
  height: 12px;
  width: ${(p) => p.$w}%;
  background-image: ${shimmerDark("rgba(234,88,12,0.06)", "rgba(234,88,12,0.14)")};
`;

// --- Panel Skeleton (full-page) ---
const PanelWrap = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 12px;
  gap: 10px;
`;

const PanelRow = styled.div`
  display: flex;
  gap: 10px;
  flex: 1;
`;

const PanelBox = styled(SkeletonBase)`
  flex: 1;
  background-image: ${shimmerDark("rgba(234,88,12,0.04)", "rgba(234,88,12,0.10)")};
  border-radius: 6px;
`;

// ── Exported components ──

/** Card skeleton with title bar + chart-like bars */
export function SkeletonCard() {
  const barHeights = [35, 62, 48, 78, 55, 42, 68];
  return (
    <CardWrap>
      <TitleBar />
      <ChartArea>
        {barHeights.map((h, i) => (
          <Bar key={i} $h={h} />
        ))}
      </ChartArea>
    </CardWrap>
  );
}

/** Card skeleton with subtitle row below title */
export function SkeletonCardCompact() {
  return (
    <CardWrap>
      <TitleBar style={{ width: "60%" }} />
      <BarShort $w={40} />
      <div style={{ flex: 1 }} />
    </CardWrap>
  );
}

/** List skeleton with dot + line rows */
export function SkeletonList({ rows = 8 }: { rows?: number }) {
  return (
    <ListWrap>
      <TitleBar style={{ marginBottom: 4 }} />
      {Array.from({ length: rows }, (_, i) => (
        <ListItem key={i}>
          <ListDot />
          <ListLine $w={55 + Math.random() * 35} />
        </ListItem>
      ))}
    </ListWrap>
  );
}

/** Text paragraph skeleton */
export function SkeletonText({ lines = 4 }: { lines?: number }) {
  const widths = [85, 70, 92, 55, 78, 60, 88];
  return (
    <TextWrap>
      {Array.from({ length: lines }, (_, i) => (
        <TextLine key={i} $w={widths[i % widths.length]} />
      ))}
    </TextWrap>
  );
}

/** Full-panel grid skeleton for GNSS / drone panels */
export function SkeletonPanel({ boxes = 3 }: { boxes?: number }) {
  return (
    <PanelWrap>
      <TitleBar style={{ width: "50%" }} />
      <PanelRow>
        {Array.from({ length: boxes }, (_, i) => (
          <PanelBox key={i} />
        ))}
      </PanelRow>
    </PanelWrap>
  );
}

/** Weather grid skeleton — 6 card slots */
export function SkeletonWeatherGrid() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
        gridTemplateRows: "repeat(6, minmax(0, 1fr))",
        gap: 20,
        width: "100%",
        height: "100%",
      }}
    >
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          style={{
            gridArea: [
              "1/1/3/2",
              "3/1/5/2",
              "5/1/7/2",
              "1/4/3/5",
              "3/4/5/5",
              "5/4/7/5",
            ][i],
          }}
        >
          <SkeletonCard />
        </div>
      ))}
    </div>
  );
}
