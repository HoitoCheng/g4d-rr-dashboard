import { useEffect, Fragment } from "react";
import styled from "styled-components";
import useMoveTo from "@/hooks/useMoveTo";
import AutoFit from "@/components/autoFit";
import { useConfigStore } from "../stores";

import Headder from "./headder";
import Footer from "./footer";
import DisasterList from "./disasterList";
import Chart1 from "./chart1";
import Chart2 from "./chart2";
import Chart3 from "./chart3";
import Chart4 from "./chart4";
import Chart5 from "./chart5";
import Chart6 from "./chart6";
import WeatherGrid from "./weatherGrid";
import DroneConsole from "./droneConsole";
import GnssPanel from "./gnssPanel";


const GridWrapper = styled.div`
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-template-rows: repeat(6, minmax(0, 1fr));
  gap: 20px;
  padding: 20px;
  animation: fadeIn 0.35s ease-out;

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;

const ContentFade = styled.div`
  animation: contentFade 0.35s ease-out;
  @keyframes contentFade {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;

const Card = styled.div`
  position: relative;
  background: rgba(255, 245, 232, 0.65);
  border: 1px solid rgba(255, 145, 0, 0.3);
  position: relative;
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
    top: -1px;
    left: -1px;
    width: 10px;
    height: 10px;
    border-top: 2px solid #ea580c;
    border-left: 2px solid #ea580c;
    transition: all 0.3s ease;
    pointer-events: none;
  }

  &::after {
    content: "";
    position: absolute;
    bottom: -1px;
    right: -1px;
    width: 10px;
    height: 10px;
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
  margin-bottom: 10px;
  padding-left: 10px;
  border-left: 4px solid #fdb961;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #5a4a42;

  span {
    font-size: 13px;
    color: rgba(0, 0, 0, 0.4);
    font-weight: normal;
  }
`;

const TITLES = {
  chart1: ["Disasters by Type", "TYPE ANALYSIS"],
  chart2: ["Region Distribution", "AFRICA REGIONS"],
  chart3: ["Critical Locations", "ENVIRONMENT WATCH"],
  chart4: ["Environment Index", "HEALTH METRICS"],
  chart5: ["Land Degradation", "SOIL QUALITY"],
  chart6: ["Risk Level", "SEVERITY SCALE"],
};

export default function Content() {
  const disasterPanel = useConfigStore((s) => s.disasterPanel);
  const mode = useConfigStore((s) => s.mode);
  const drone = useConfigStore((s) => s.drone);
  const bar = useConfigStore((s) => s.bar);
  const topBox = useMoveTo("toBottom", 0.6);
  const leftBox = useMoveTo("toRight", 0.8, 0.5);
  const leftBox1 = useMoveTo("toRight", 0.8, 0.6);
  const leftBox2 = useMoveTo("toRight", 0.8, 0.7);
  const rightBox = useMoveTo("toLeft", 0.8, 0.5);
  const rightBox1 = useMoveTo("toLeft", 0.8, 0.6);
  const rightBox2 = useMoveTo("toLeft", 0.8, 0.7);
  const bottomBox = useMoveTo("toTop", 0.8, 0.5);

  useEffect(() => {
    useConfigStore.getState().fetchEvents();
  }, []);

  useEffect(() => {
    const unMapPlaySub = useConfigStore.subscribe(
      (s) => s.mapPlayComplete,
      (v) => {
        if (v) {
          topBox.restart();
          bottomBox.restart();
          leftBox.restart();
          leftBox1.restart();
          leftBox2.restart();
          rightBox.restart();
          rightBox1.restart();
          rightBox2.restart();
        }
      }
    );

    return () => {
      unMapPlaySub();
    };
  }, []);

  return (
    <AutoFit>
      {bar ? null : (
        <>
          <Headder ref={topBox.ref} />
          <GridWrapper>
            {drone ? (
              <ContentFade key="drone" style={{ gridArea: "1 / 1 / 7 / 5", position: "relative" }}>
                <div style={{
                  position: "absolute", bottom: 12, left: 12, zIndex: 100,
                  width: 520, height: 400,
                  background: "rgba(255, 245, 232, 0.92)", backdropFilter: "blur(8px)",
                  border: "1px solid rgba(255, 145, 0, 0.25)", borderRadius: 8, padding: 0,
                }}>
                  <DroneConsole />
                </div>
                <div style={{
                  position: "absolute", bottom: 12, right: 12, zIndex: 100,
                  width: 300, maxHeight: 380, overflow: "hidden",
                  background: "rgba(15, 15, 25, 0.92)", backdropFilter: "blur(8px)",
                  border: "1px solid rgba(255, 145, 0, 0.2)", borderRadius: 8, padding: 0,
                }}>
                  <GnssPanel />
                </div>
              </ContentFade>
            ) : mode ? (
          <Fragment key="charts">
        {disasterPanel ? (
          <div style={{ gridArea: "1 / 1 / 7 / 2", position: "relative", overflow: "hidden" }}>
            <DisasterList />
          </div>
        ) : (
          <>
            <Card ref={leftBox.ref} style={{ gridArea: "1 / 1 / 3 / 2" }}>
              <CardTitle>
                {TITLES.chart1[0]}
                <span>{TITLES.chart1[1]}</span>
              </CardTitle>
              <Chart1 />
            </Card>
            <Card ref={leftBox1.ref} style={{ gridArea: "3 / 1 / 5 / 2" }}>
              <CardTitle>
                {TITLES.chart2[0]}
                <span>{TITLES.chart2[1]}</span>
              </CardTitle>
              <Chart2 />
            </Card>
            <Card ref={leftBox2.ref} style={{ gridArea: "5 / 1 / 7 / 2" }}>
              <CardTitle>
                {TITLES.chart3[0]}
                <span>{TITLES.chart3[1]}</span>
              </CardTitle>
              <Chart3 />
            </Card>
          </>
        )}
        <Card ref={rightBox.ref} style={{ gridArea: "1 / 4 / 3 / 5" }}>
          <CardTitle>
            {TITLES.chart4[0]}
            <span>{TITLES.chart4[1]}</span>
          </CardTitle>
          <Chart4 />
        </Card>
        <Card ref={rightBox1.ref} style={{ gridArea: "3 / 4 / 5 / 5" }}>
          <CardTitle>
            {TITLES.chart5[0]}
            <span>{TITLES.chart5[1]}</span>
          </CardTitle>
          <Chart5 />
        </Card>
        <Card ref={rightBox2.ref} style={{ gridArea: "5 / 4 / 7 / 5" }}>
          <CardTitle>
            {TITLES.chart6[0]}
            <span>{TITLES.chart6[1]}</span>
          </CardTitle>
          <Chart6 />
        </Card>
          </Fragment>
        ) : (
          <ContentFade key="weather" style={{ gridArea: "1 / 1 / 7 / 5", position: "relative" }}>
            <WeatherGrid />
          </ContentFade>
        )}
          </GridWrapper>
        </>
      )}
      <Footer ref={bottomBox.ref} />
    </AutoFit>
  );
}
