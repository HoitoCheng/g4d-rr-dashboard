import { Fragment } from "react";
import DroneConsole from "../panel/droneConsole";
import GnssPanel from "../panel/gnssPanel";
import { Card } from "@/pages/Demo1/components/contentLayout";

export default function DroneLayout() {
  return (
    <Fragment key="drone">
      <DroneConsole />
      <Card style={{ gridArea: "1 / 4 / 7 / 5", padding: 0 }}>
        <GnssPanel />
      </Card>
    </Fragment>
  );
}
