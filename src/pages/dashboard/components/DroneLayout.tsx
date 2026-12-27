import { Fragment } from "react";
import styled from "styled-components";
import DroneConsole from "../panel/droneConsole";
import GnssPanel from "../panel/gnssPanel";
import { Card } from "@/pages/dashboard/components/contentLayout";

const GnssSideCard = styled(Card)`
  grid-area: 1 / 4 / 7 / 5;
  padding: 0;

  @media (max-width: 1100px) {
    display: none;
  }
`;

export default function DroneLayout() {
  return (
    <Fragment key="drone">
      <DroneConsole />
      <GnssSideCard>
        <GnssPanel />
      </GnssSideCard>
    </Fragment>
  );
}
