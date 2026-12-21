import "./map.scss";
import { MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import Pin from "../pin/Pin";

// Shown when there are no listings to place.
const DEFAULT_VIEW = { center: [40.7128, -74.006], zoom: 10 };

// The map opens with every listing in view: one listing close up, several
// fitted together. A new set of listings opens a new map, because the map
// only reads its view when it opens.
function Map({ items }) {
  const points = items
    .map((item) => [Number(item.latitude), Number(item.longitude)])
    .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng));
  const view =
    points.length > 1 ? { bounds: points, boundsOptions: { padding: [40, 40], maxZoom: 14 } }
    : points.length === 1 ? { center: points[0], zoom: 14 }
    : DEFAULT_VIEW;

  return (
    <MapContainer key={points.join(";")} {...view} scrollWheelZoom={false} className="map">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {items.map((item) => <Pin key={item.id} item={item}/>)}
    </MapContainer>
  );
}

export default Map;
