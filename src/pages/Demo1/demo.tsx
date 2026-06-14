import { useEffect } from "react";
import styled from "styled-components";
import { useConfigStore } from "./stores";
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
  useEffect(() => {
    return useConfigStore.getState().reset();
  }, []);

  // 地图加载完成后触发展开面板
  useEffect(() => {
    const timer = setTimeout(() => {
      useConfigStore.setState({ mapPlayComplete: true });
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
