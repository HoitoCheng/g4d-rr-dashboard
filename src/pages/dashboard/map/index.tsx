import styled from "styled-components";
import {
  MapContainer,
  TileLayer,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import DisasterMarkers from "./disasterMarkers";
import DroneSimulation from "./droneSimulation";
import GnssSatelliteLayer from "./gnssSatelliteLayer";
import CitizenReportMarkers from "./citizenReportMarkers";
import AfricaGeoMarkers from "./africaGeoMarkers";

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
`;

export default function Map() {
  /* cloud fetch removed */

  return (
    <MapWrapper>
      <MapContainer
        center={[5, 20]}
        zoom={3}
        minZoom={2}
        maxBounds={[[-60, -50], [60, 80]] as [[number, number], [number, number]]}
        maxBoundsViscosity={0}
        zoomControl={false}
        style={{ width: "100%", height: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <DisasterMarkers />
        <DroneSimulation />
        <GnssSatelliteLayer />
        <CitizenReportMarkers />
        <AfricaGeoMarkers />
      </MapContainer>
    </MapWrapper>
  );
}
