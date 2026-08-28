"use client";

import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  ZoomControl,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Pothole } from "@/types/pothole";
import { PotholePopup } from "./PotholePopup";

// Kecamatan Genuk center coordinates
const GENUK_CENTER: [number, number] = [-7.0054, 110.4376];
const DEFAULT_ZOOM = 13;

// Single marker icon (red — pothole)
function createMarkerIcon(): L.DivIcon {
  const color = "#EF4444";
  const size = 16;

  return L.divIcon({
    className: "custom-marker",
    html: `
      <div style="position: relative; width: ${size}px; height: ${size}px;">
        <div class="marker-pulse-ring" style="
          position: absolute;
          inset: -4px;
          border-radius: 50%;
          background: ${color}40;
          border: 2px solid ${color}60;
        "></div>
        <div style="
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: ${color};
          box-shadow: 0 0 12px ${color}80;
          border: 2px solid ${color};
        "></div>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

// Map event handler
function MapEvents({
  onSelectPothole,
}: {
  onSelectPothole: (p: Pothole | null) => void;
}) {
  const map = useMap();
  useEffect(() => {
    map.on("click", () => {
      onSelectPothole(null);
    });
  }, [map, onSelectPothole]);
  return null;
}

export function MapCanvas({
  potholes,
  onSelectPothole,
}: {
  potholes: Pothole[];
  onSelectPothole: (p: Pothole | null) => void;
}) {
  return (
    <div className="absolute inset-0 z-0">
      <MapContainer
        center={GENUK_CENTER}
        zoom={DEFAULT_ZOOM}
        zoomControl={false}
        className="h-full w-full"
        attributionControl={true}
      >
        <ZoomControl position="bottomright" />

        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        <MapEvents onSelectPothole={onSelectPothole} />

        {/* Render setiap pothole sebagai marker individual */}
        {potholes.map((pothole) => (
          <Marker
            key={pothole.id}
            position={[pothole.latitude, pothole.longitude]}
            icon={createMarkerIcon()}
          >
            <Popup>
              <PotholePopup pothole={pothole} />
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
