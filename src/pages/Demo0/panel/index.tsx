import { useEffect, useRef } from "react";
import styled from "styled-components";
import { useMapStyleStore } from "../stores";
import useMoveTo from "@/hooks/useMoveTo";
import AutoFit from "@/components/autoFit";
import Button from "@/components/button";
import Chart1 from "./chart1";
import Chart2 from "./chart2";
import Chart3 from "./chart3";
import Chart4 from "./chart4";
import { mockData, getTypeCounts, getAvgEnvIndex } from "@/disasterData";

import bg from "@/assets/card_bg.jpg";

const Radial = styled.div`
  position: absolute;
  inset: 0;
  z-index: -1;
  background: radial-gradient(transparent 60%, black);
  transition: opacity 0.8s;
`;

const GridWrapper = styled.div`
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-template-rows: repeat(4, minmax(0, 1fr));
  gap: 20px;
  padding: 20px;
`;

const Card = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  color: #ffffff;
  pointer-events: auto;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(141, 141, 141, 0.2);
  border-radius: 4px;

  &::before {
    content: "";
    position: absolute;
    inset: 0;
    background-image: url(${bg});
    background-size: 100px;
    opacity: 0.2;
    border-radius: 0px;
    z-index: -1;
  }
`;

const Title = styled.div`
  font-family: "pmzd";
  width: 100%;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  font-size: 32px;
  letter-spacing: 0px;
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  color: #ffffff;
  padding-left: 20px;
`;

const TitleWrapper = styled(Card)`
  flex-direction: row;
  align-items: center;
  height: 80px;
`;

const CardTitle = styled.div`
  font-family: "pmzd";
  font-size: 24px;
  padding: 6px 16px;
  letter-spacing: 0.03em;
`;

const BottomBox = styled.div`
  position: absolute;
  pointer-events: auto;
  bottom: 20px;
  left: 50%;
  display: flex;
  gap: 20px;
`;

const StatsBox = styled.div`
  display: flex;
  gap: 20px;
  padding: 0 20px;
`;

const StatItem = styled.div<{ $color?: string }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  .value {
    font-family: "pmzd";
    font-size: 22px;
    color: ${({ $color }) => $color || "#5E9EFF"};
  }
  .label {
    font-size: 11px;
    color: rgba(255,255,255,0.5);
  }
`;

export default function Panel() {
  const radialRef = useRef<HTMLDivElement>(null!);
  const topBox = useMoveTo("toBottom", 0.6, 1);
  const leftBox = useMoveTo("toRight", 0.8, 1.5);
  const leftBox1 = useMoveTo("toRight", 0.8, 1.5);
  const rightBox = useMoveTo("toLeft", 0.8, 1.5);
  const rightBox1 = useMoveTo("toLeft", 0.8, 1.5);
  const bottomBox = useMoveTo("toTop", 0.8, 1.5, "translateX(-50%)");

  const togglePureMode = useMapStyleStore((s) => s.togglePureMode);
  const toggleMapStyle = useMapStyleStore((s) => s.toggleMapStyle);

  const typeCounts = getTypeCounts(mockData);
  
  const avgEnv = getAvgEnvIndex(mockData);

  useEffect(() => {
    let initial = true;
    bottomBox.restart(initial);
    const unSub = useMapStyleStore.subscribe(
      (s) => s.pureMode,
      (v) => {
        if (!v) {
          topBox.restart(initial);
          leftBox.restart(initial);
          leftBox1.restart(initial);
          rightBox.restart(initial);
          rightBox1.restart(initial);
          radialRef.current.style.setProperty("opacity", "1");
        } else {
          topBox.reverse();
          leftBox.reverse();
          leftBox1.reverse();
          rightBox.reverse();
          rightBox1.reverse();
          radialRef.current.style.setProperty("opacity", "0");
        }
      },
      { fireImmediately: true }
    );
    initial = false;
    return () => { initial = true; unSub(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AutoFit>
      <Radial ref={radialRef} />
      <TitleWrapper ref={topBox.ref}>
        <Title>Africa Disaster Monitor</Title>
        <StatsBox>
          <StatItem $color="#3B82F6">
            <span className="value">{typeCounts.Flood}</span>
            <span className="label">Floods</span>
          </StatItem>
          <StatItem $color="#F97316">
            <span className="value">{typeCounts.Wildfire}</span>
            <span className="label">Wildfires</span>
          </StatItem>
          <StatItem $color="#EAB308">
            <span className="value">{typeCounts.Drought}</span>
            <span className="label">Droughts</span>
          </StatItem>
          <StatItem $color="#22C55E">
            <span className="value">{avgEnv}</span>
            <span className="label">Env. Index</span>
          </StatItem>
        </StatsBox>
      </TitleWrapper>
      <GridWrapper>
        <Card ref={leftBox.ref} style={{ gridArea: "1 / 1 / 3 / 2" }}>
          <CardTitle>Disasters by Type</CardTitle>
          <Chart1 />
        </Card>
        <Card ref={leftBox1.ref} style={{ gridArea: "3 / 1 / 5 / 2" }}>
          <CardTitle>Affected Regions</CardTitle>
          <Chart2 />
        </Card>
        <Card ref={rightBox.ref} style={{ gridArea: "1 / 4 / 3 / 5" }}>
          <CardTitle style={{ textAlign: "right" }}>Risk Distribution</CardTitle>
          <Chart3 />
        </Card>
        <Card ref={rightBox1.ref} style={{ gridArea: "3 / 4 / 5 / 5" }}>
          <CardTitle style={{ textAlign: "right" }}>Critical Locations</CardTitle>
          <Chart4 />
        </Card>

        <BottomBox ref={bottomBox.ref}>
          <Button onClick={toggleMapStyle}>Toggle Style</Button>
          <Button onClick={togglePureMode}>Pure Mode</Button>
        </BottomBox>
      </GridWrapper>
    </AutoFit>
  );
}
