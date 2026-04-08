import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { Link } from "react-router-dom";

const createMarker = (selected = false) =>
  L.divIcon({
    className: "",
    html: `<div class="${selected ? "map-pin map-pin-active" : "map-pin"}"></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 26],
    popupAnchor: [0, -22],
  });

function RecenterMap({ center }) {
  const map = useMap();

  useEffect(() => {
    map.setView([center.lat, center.lng], 12, { animate: true });
  }, [center, map]);

  return null;
}

export default function MapPanel({ libraries, center, activeLibrary, onSelectLibrary }) {
  return (
    <div className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-[0_18px_44px_rgba(15,23,42,0.08)]">
      <MapContainer center={[center.lat, center.lng]} zoom={12} scrollWheelZoom className="h-[520px] w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <RecenterMap center={center} />

        {libraries.map((library) => (
          <Marker
            key={library._id}
            position={[library.lat, library.lng]}
            icon={createMarker(activeLibrary?._id === library._id)}
            eventHandlers={{ click: () => onSelectLibrary(library) }}
          >
            <Popup>
              <div className="max-w-xs p-1">
                <h3 className="font-display text-lg font-semibold text-gray-900">{library.name}</h3>
                <p className="mt-1 text-sm text-gray-500">{library.address}</p>
                <p className="mt-2 text-sm font-medium text-gray-900">{library.availableSeats} seats available</p>
                <Link to={`/libraries/${library._id}`} className="mt-3 inline-block text-sm font-semibold text-violet-600">
                  Open library
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}

        <Marker position={[center.lat, center.lng]} icon={createMarker(true)}>
          <Popup>Your search center</Popup>
        </Marker>
      </MapContainer>

      {activeLibrary ? (
        <div className="border-t border-slate-200 bg-white px-5 py-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">{activeLibrary.name}</h3>
              <p className="text-sm text-slate-500">{activeLibrary.address}</p>
            </div>
            <div className="text-right">
              <p className="inline-flex rounded-full bg-green-50 px-3 py-1 text-sm font-semibold text-green-700 ring-1 ring-green-100">
                {activeLibrary.availableSeats} seats available
              </p>
              <p className="mt-2 text-xs text-slate-500">
                {typeof activeLibrary.distanceKm === "number" ? `${activeLibrary.distanceKm.toFixed(1)} km away` : "Nearby"}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
