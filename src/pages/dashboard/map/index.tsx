import styled from "styled-components";
import { useEffect, useState } from "react";
import {
  useMap,
  MapContainer,
  TileLayer,
  ScaleControl,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import DisasterMarkers from "./disasterMarkers";
import DroneSimulation from "./droneSimulation";
import GnssSatelliteLayer from "./gnssSatelliteLayer";
import CitizenReportMarkers from "./citizenReportMarkers";
import AfricaGeoMarkers from "./africaGeoMarkers";
import { useMapLayersStore } from "../stores/mapLayers";

// Fix Leaflet default icon paths
// @ts-expect-error Leaflet internal API
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const MapWrapper = styled.div`
  width: 100%;
  height: 100%;
  position: relative;
  z-index: 0;
  .leaflet-control-attribution {max-width:calc(100vw - 108px); line-height:1.35;}
  .leaflet-control-scale {margin:0 0 20px 16px;}
  .leaflet-control-scale-line {border-color:#455f68; color:#20363d; background:#ffffffcf;}
  @media(max-width:800px){.leaflet-control-scale{margin:0 0 2px 8px;}}
`;

function Positron() {
  const map = useMap();
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    if (fallback) return;
    let disposed = false;
    let layer: L.Layer | undefined;
    const timeout = window.setTimeout(() => setFallback(true), 15000);
    void import("./positron").then(({ createPositron }) => {
      if (disposed) return;
      const vector = createPositron();
      layer = vector;
      vector.addTo(map);
      vector.getMaplibreMap().once("load", () => window.clearTimeout(timeout));
    }).catch(() => {
      if (!disposed) setFallback(true);
    });
    return () => {
      disposed = true;
      window.clearTimeout(timeout);
      layer?.remove();
    };
  }, [map, fallback]);
  return fallback ? (
    <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
  ) : null;
}

function Basemap() {
  const satellite = useMapLayersStore(s => s.satelliteImagery);
  const key = import.meta.env.VITE_CARTO_API_KEY;
  return satellite ? (
    <TileLayer
      key="imagery"
      url="https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
      attribution='<a href="https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9">Esri</a>, Vantor, Earthstar Geographics, GIS User Community'
      maxZoom={20}
      maxNativeZoom={18}
    />
  ) : key ? (
    <TileLayer
      key="positron"
      url={`https://basemaps.cartocdn.com/rastertiles/light_all/{z}/{x}/{y}.png?key=${encodeURIComponent(key)}`}
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
      maxZoom={20}
    />
  ) : <Positron />;
}

export default function Map() {
  return (
    <MapWrapper>
      <MapContainer
        center={[5, 20]}
        zoom={3}
        minZoom={2}
        maxZoom={20}
        maxBounds={[[-60, -50], [60, 80]] as [[number, number], [number, number]]}
        maxBoundsViscosity={0}
        zoomControl={false}
        style={{ width: "100%", height: "100%" }}
      >
        <Basemap />
        <ScaleControl imperial={false} maxWidth={80} />
        <DisasterMarkers />
        <DroneSimulation />
        <GnssSatelliteLayer />
        <CitizenReportMarkers />
        <AfricaGeoMarkers />
      </MapContainer>
    </MapWrapper>
  );
}
