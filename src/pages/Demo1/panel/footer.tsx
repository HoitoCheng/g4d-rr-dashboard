import type { ComponentProps } from "react";
import styled from "styled-components";
import { useConfigStore } from "../stores";

const Wrapper = styled.div`
  position: absolute;
  bottom: 0;
  height: 100px;
  width: 100%;
`;

const Buttons = styled.div`
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 600px;
  height: 80px;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  gap: 30px;
  z-index: 10;
  padding-bottom: 20px;
`;

const Button = styled.button<{ $active?: boolean }>`
  pointer-events: auto;
  position: relative;
  background: linear-gradient(135deg, #ff6715 0%, #ff8c00 100%);
  color: white;
  border: none;
  outline: none;
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      135deg,
      rgba(234, 88, 12, 0.1) 0%,
      transparent 100%
    );
    opacity: 0;
    transition: opacity 0.3s;
  }

  &:hover {
    transform: translateY(-5px) scale(1.1);
    border-color: #ff6715;
    box-shadow: 0 0 15px rgba(255, 103, 21, 0.4);
    color: #ff6715;
  }

  &:hover::before {
    opacity: 1;
  }

  &.active:hover {
    box-shadow: 0 6px 20px rgba(255, 103, 21, 0.7);
  }

  ${(props) =>
    props.$active &&
    `
    width: 60px;
    height: 60px;
    background: rgba(255, 255, 255, 0.95);
    color: #d35400 !important;
    border: 1px solid rgba(234, 88, 12, 0.3);
    box-shadow: 0 4px 15px rgba(255, 103, 21, 0.3);
    margin-bottom: 5px;
  `}
`;

const Bg = () => (
  <svg
    viewBox="0 0 1920 100"
    preserveAspectRatio="none"
    width="100%"
    height="100%">
    <defs>
      <linearGradient id="grad-bottom" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fff5e8" stopOpacity="0.5" />
        <stop offset="100%" stopColor="#fff5e8" stopOpacity="1" />
      </linearGradient>

      <path id="pulse-path" d="M960,100 Q960,40 1300,40" />
      <path id="pulse-path-left" d="M960,100 Q960,40 620,40" />
    </defs>

    <path
      d="M0,100 H1920 V100 Q1600,100 1450,100 Q1300,80 1200,60 Q960,10 720,60 Q620,80 470,100 Q320,100 0,100 Z"
      fill="url(#grad-bottom)"
      stroke="none"></path>

    <path
      d="M0,100 Q320,100 470,100 Q620,80 720,60 Q960,10 1200,60 Q1300,80 1450,100 Q1600,100 1920,100"
      fill="none"
      stroke="#ff6715"
      strokeWidth="1"
      strokeOpacity="0.4"></path>

    <path
      d="M720,60 Q960,10 1200,60"
      fill="none"
      stroke="#ff6715"
      strokeWidth="2"
      strokeLinecap="round"></path>
  </svg>
);

export default function Footer(props: ComponentProps<typeof Wrapper>) {
  const { mode, bar, disasterPanel, cloud, drone } =
    useConfigStore();

  const ALL_ORANGE = { mode: true, disasterPanel: false, cloud: false, bar: false, drone: false };

  const activate = (overrides: Record<string, any>) => {
    useConfigStore.setState({ ...ALL_ORANGE, droneAction: null, ...overrides });
  };

  const handleWeatherClick = () => {
    if (mode) {
      const store = useConfigStore.getState();
      const next = ((store.weatherTemplate + 1) % 5) as 0 | 1 | 2 | 3 | 4;
      activate({ mode: false });
      useConfigStore.setState({ weatherTemplate: next });
    } else {
      useConfigStore.setState(ALL_ORANGE);
    }
  };

  const handleDisasterClick = () => {
    if (!disasterPanel) {
      activate({ disasterPanel: true });
    } else {
      useConfigStore.setState(ALL_ORANGE);
    }
  };

  const handleDroneClick = () => {
    if (!drone) {
      activate({ drone: true });
    } else {
      useConfigStore.setState({ ...ALL_ORANGE, droneAction: null });
    }
  };

  const handleToggle = (key: 'cloud' | 'bar') => {
    const s = useConfigStore.getState();
    if (!s[key]) {
      activate({ [key]: true });
    } else {
      useConfigStore.setState(ALL_ORANGE);
    }
  };

  return (
    <Wrapper {...props}>
      <Bg />
      <Buttons>
        <Button $active={!mode} onClick={handleWeatherClick}>
          <svg
            fill="currentColor"
            viewBox="0 0 1024 1024"
            width="24"
            height="24">
            <path d="M746.666667 725.333333c59.733333-12.8 106.666667-64 106.666666-128 0-72.533333-55.466667-128-128-128-17.066667 0-29.866667 4.266667-42.666666 8.533334V469.333333c0-93.866667-76.8-170.666667-170.666667-170.666666s-170.666667 76.8-170.666667 170.666666c0 17.066667 4.266667 29.866667 4.266667 46.933334-8.533333-4.266667-17.066667-4.266667-25.6-4.266667C260.266667 512 213.333333 558.933333 213.333333 618.666667S260.266667 725.333333 320 725.333333h426.666667z m0 85.333334h-426.666667C213.333333 810.666667 128 725.333333 128 618.666667c0-85.333333 55.466667-157.866667 128-183.466667C273.066667 311.466667 379.733333 213.333333 512 213.333333c110.933333 0 209.066667 72.533333 243.2 170.666667 102.4 12.8 183.466667 102.4 183.466667 213.333333s-85.333333 200.533333-192 213.333334z"></path>
          </svg>
        </Button>

        <Button $active={disasterPanel} onClick={handleDisasterClick}>
          <svg
            fill="currentColor"
            viewBox="0 0 1024 1024"
            width="24"
            height="24">
            <path d="M492.416 658.176L230.826667 504.32V196.565333L492.373333 42.666667l261.589334 153.898666v307.754667l-261.589334 153.856z m200.064-184.661333V276.565333l-169.301333 103.296v197.888l169.301333-104.234666z m-400.128 0l169.301333 104.192V370.816L292.352 269.354667v204.16z m200.064-369.28L316.672 212.352l179.2 107.306667h6.912l170.624-104.149334-180.992-111.274666zM569.344 858.24L430.848 981.333333v-96.213333C194.901333 864.298667 0 750.208 0 612.053333c0-62.250667 36.949333-119.466667 98.389333-165.632l40.533334 42.666667c-48.64 34.858667-77.354667 77.184-77.354667 122.922667 0 105.813333 167.424 193.365333 369.28 211.541333V735.146667l138.496 123.093333zM646.314667 813.056c161.834667-30.976 276.949333-109.226667 276.949333-201.045333 0-51.2-35.882667-98.218667-95.616-135.168l42.453333-42.453334c71.552 48.128 114.730667 110.037333 114.730667 177.621334 0 122.709333-142.037333 226.645333-338.517333 262.997333v-61.952z"></path>
          </svg>
        </Button>

        <Button $active={cloud} onClick={() => handleToggle("cloud")}>
          <svg
            fill="currentColor"
            viewBox="0 0 1024 1024"
            width="24"
            height="24">
            <path d="M874.666667 21.333333l47.509333 101.824L1024 170.666667l-101.824 47.509333L874.666667 320l-47.509334-101.824L725.333333 170.666667l101.824-47.509334zM512 21.333333l156.138667 334.528L1002.666667 512l-334.528 156.138667L512 1002.666667l-156.138667-334.528L21.333333 512l334.528-156.138667L512 21.333333z m107.968 382.698667L512 172.650667l-107.968 231.381333L172.650667 512l231.381333 107.968 107.946667 231.36 107.989333-231.36L851.328 512l-231.36-107.946667z"></path>
          </svg>
        </Button>

        <Button $active={drone} onClick={handleDroneClick}>
          <svg
            fill="currentColor"
            viewBox="0 0 1024 1024"
            width="24"
            height="24">
            <path d="M512 170.666667c-99.242667 0-187.690667 38.314667-254.336 100.736L198.997333 212.736C282.325333 135.168 392.533333 85.333333 512 85.333333s229.674667 49.834667 313.002667 127.402667l-58.666667 58.666667C699.690667 209.024 611.242667 170.666667 512 170.666667z m0 170.666666c-56.554667 0-107.008 22.186667-144.426667 58.410667L309.930667 342.101333C360.362667 291.541333 431.829333 256 512 256s151.637333 35.541333 202.069333 86.101333l-57.642666 57.642667C619.008 363.52 568.554667 341.333333 512 341.333333zM341.333333 512c0 94.293333 76.373333 170.666667 170.666667 170.666667s170.666667-76.373333 170.666667-170.666667-76.373333-170.666667-170.666667-170.666667S341.333333 417.706667 341.333333 512z m85.333334 0c0-47.146667 38.186667-85.333333 85.333333-85.333333s85.333333 38.186667 85.333333 85.333333-38.186667 85.333333-85.333333 85.333333S426.666667 559.146667 426.666667 512zM170.666667 768V597.333333H256v170.666667h512V597.333333h85.333333v170.666667c0 47.146667-38.186667 85.333333-85.333333 85.333333H256c-47.146667 0-85.333333-38.186667-85.333333-85.333333z"></path>
          </svg>
        </Button>

        <Button $active={bar} onClick={() => handleToggle("bar")}>
          <svg
            fill="currentColor"
            viewBox="0 0 1024 1024"
            width="24"
            height="24">
            <path d="M211.176727 809.425455a34.909091 34.909091 0 0 1-34.909091-34.909091V367.522909a34.909091 34.909091 0 0 1 69.818182 0v406.993455a34.909091 34.909091 0 0 1-34.909091 34.909091z m329.821091-34.909091V90.298182a34.909091 34.909091 0 0 0-69.818182 0v684.218182a34.909091 34.909091 0 0 0 69.818182 0z m289.000727 0V367.522909a34.909091 34.909091 0 0 0-69.818181 0v406.993455a34.909091 34.909091 0 0 0 69.818181 0zM977.454545 933.701818a34.909091 34.909091 0 0 0-34.90909-34.909091H81.454545a34.909091 34.909091 0 0 0 0 69.818182h861.09091a34.909091 34.909091 0 0 0 34.90909-34.909091z"></path>
          </svg>
        </Button>
      </Buttons>
    </Wrapper>
  );
}
