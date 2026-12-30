import { maplibreGL } from "@maplibre/maplibre-gl-leaflet";
import "maplibre-gl/dist/maplibre-gl.css";

export function createPositron() {
  return maplibreGL({
    style: "https://tiles.openfreemap.org/styles/positron",
    interactive: false,
    attributionControl: {
      customAttribution: '<a href="https://openfreemap.org">OpenFreeMap</a> © <a href="https://openmaptiles.org/">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    },
  });
}
