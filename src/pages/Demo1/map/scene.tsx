import { Suspense } from "react";
import Cloud from "./cloud";
import Base from "./base";
import Bottom from "./bottom";
import type { CityGeoJSON } from "@/types/map";
import { useOutlineData } from "@/hooks/useOutlineData";

import scMapData from "@/assets/sc.json";

const mapData = scMapData as CityGeoJSON;

export default function Scene() {
  const outlineData = useOutlineData() as unknown as CityGeoJSON;

  return (
    <Suspense fallback={null}>
      <Cloud />

      <Base data={mapData} outlineData={outlineData} />

      <Bottom />
    </Suspense>
  );
}
