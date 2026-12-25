import { useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Custom SVG pin avoids Vite default Leaflet image path issues
const pinIcon = L.divIcon({
  className: 'sc-map-pin',
  html: `<div style="width:26px;height:26px;background:#172b4d;border:3px solid #e87524;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>`,
  iconSize: [26, 26],
  iconAnchor: [13, 26],
  popupAnchor: [0, -24],
});

function RecenterMap({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] != null && center[1] != null) {
      map.setView(center, zoom);
    }
  }, [center, zoom, map]);
  return null;
}

function ClickPicker({ onPick }) {
  useMapEvents({
    click(event) {
      if (onPick) {
        onPick(event.latlng.lat, event.latlng.lng);
      }
    },
  });
  return null;
}

export default function MapView({
  markers = [],
  center = [17.385, 78.4867],
  zoom = 12,
  height = 360,
  onPickLocation,
}) {
  const validMarkers = markers.filter((m) => m.lat != null && m.lng != null);
  const effectiveCenter =
    validMarkers.length > 0 ? [validMarkers[0].lat, validMarkers[0].lng] : center;

  return (
    <div className="map-frame" style={{ height }}>
      <MapContainer
        center={effectiveCenter}
        zoom={zoom}
        scrollWheelZoom={false}
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <RecenterMap center={effectiveCenter} zoom={zoom} />
        {onPickLocation && <ClickPicker onPick={onPickLocation} />}
        {validMarkers.map((marker) => (
          <Marker
            key={marker.id || `${marker.lat}-${marker.lng}`}
            position={[marker.lat, marker.lng]}
            icon={pinIcon}
          >
            <Popup>
              <strong>{marker.title}</strong>
              {marker.subtitle && <div style={{ marginTop: 4, fontSize: 12 }}>{marker.subtitle}</div>}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
