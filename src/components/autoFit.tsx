import { useId, useLayoutEffect, type ComponentProps } from "react";
import styled from "styled-components";
import autofit from "autofit.js";

const Wrapper = styled.div`
  position: relative;
  width: 100%;
  flex: 1;
  min-height: 0;
  pointer-events: none;
  z-index: 100;
  display: flex;
  flex-direction: column;
`;

export type AutoFitProps = Omit<ComponentProps<typeof Wrapper>, "id">;

const isMobile = () => window.innerWidth < 768;

export default function AutoFit(props: AutoFitProps) {
  const id = `autofit_${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useLayoutEffect(() => {
    const dw = isMobile() ? 960 : 1920;
    const dh = isMobile() ? 540 : 1080;
    autofit.init({ el: `#${id}`, dw, dh });

    return () => {
      autofit.off();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <Wrapper id={id} {...props} />;
}
