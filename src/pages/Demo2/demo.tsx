import { useEffect } from "react";
import styled from "styled-components";
import { useConfigStore } from "./stores";
import Map from "./map";
import Panel from "./panel";

const Wrapper = styled.div`
  position: relative;
  width: 100vw;
  height: 100vh;
`;

export default function Index() {
  useEffect(() => {
    useConfigStore.getState().reset();
    useConfigStore.getState().fetchEvents();
    const interval = setInterval(() => {
      useConfigStore.getState().fetchEvents();
    }, 60000); // refresh every 60 seconds
    return () => clearInterval(interval);
  }, []);
  return (
    <Wrapper>
      <Map />
      <Panel />
    </Wrapper>
  );
}
