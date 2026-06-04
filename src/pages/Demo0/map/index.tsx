import { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { Center } from "@react-three/drei";
import { geoMercator } from "d3-geo";
import { gsap } from "gsap";
import BaseMap from "./baseMap";
import OutLine from "./outline";
import FlyLine from "./flyLine";

export default function Index() {
  const camera = useThree((state) => state.camera);

  const projection = useMemo(() => {
    return geoMercator()
      .center([20, 5])
      .translate([0, 0]);
  }, []);

  useLayoutEffect(() => {
    const tween = gsap.fromTo(
      camera.position,
      { x: -30, y: 30, z: 60 },
      { x: 0, y: 20, z: 55, duration: 1.5, ease: "sine.inOut" }
    );

    return () => {
      tween.kill();
    };
  }, [camera]);

  return (
    <Center top>
      <group rotation={[-Math.PI / 2, 0, 0]} scale={0.55}>
        <BaseMap projection={projection} />
        <OutLine projection={projection} />
        <FlyLine projection={projection} />
      </group>
    </Center>
  );
}
