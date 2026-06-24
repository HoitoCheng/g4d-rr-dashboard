import { useEffect } from "react";
import styled from "styled-components";
import { useMapLayersStore } from "./stores/mapLayers";
import { useDashboardViewStore } from "./stores/dashboardView";
import { useDroneStore } from "./stores/drone";
import { useDisasterStore } from "./stores/disaster";
import { useAfricaGeoStore } from "./stores/africaGeo";
import Panel from "./panel";
import Map from "./map";

const Wrapper = styled.div`
  position: relative;
  width: 100vw;
  height: 100vh;
`;

const PanelLayer = styled.div`
  position: absolute;
  inset: 0;
  z-index: 10;
  pointer-events: none;
`;

export default function Index() {
  // Fetch disaster events on mount and poll every 60 seconds
  useEffect(() => {
    useDisasterStore.getState().fetchEvents();
    const interval = setInterval(() => {
      useDisasterStore.getState().fetchEvents();
    }, 60000);
    return () => {
      clearInterval(interval);
      useMapLayersStore.getState().reset();
      useDashboardViewStore.getState().reset();
      useDroneStore.getState().reset();
      useDisasterStore.getState().reset();
      useAfricaGeoStore.getState().reset();
    };
  }, []);

  // 地图加载完成后触发展开面板
  useEffect(() => {
    const timer = setTimeout(() => {
      useMapLayersStore.setState({ mapPlayComplete: true });
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Wrapper>
      <Map />
      <PanelLayer>
        <Panel />
      </PanelLayer>
    </Wrapper>
  );
}
