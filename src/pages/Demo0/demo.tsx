import { lazy, Suspense } from "react";
import styled from "styled-components";

const NarrativeDemo = lazy(() => import("./NarrativeDemo"));

const Wrapper = styled.div`
  position: relative;
  width: 100vw;
  height: 100vh;
  background: #0a0a0f;
  overflow: hidden;
`;

const Fallback = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255,255,255,0.3);
  font-family: monospace;
  font-size: 14px;
`;

export default function Demo() {
  return (
    <Wrapper>
      <Suspense fallback={<Fallback>Loading 3D scene...</Fallback>}>
        <NarrativeDemo />
      </Suspense>
    </Wrapper>
  );
}
