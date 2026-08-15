"use client";

import { useEffect, useState, useRef, useCallback } from "react";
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
import { ClusterPopup } from "./ClusterPopup";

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

// Cluster icon
function createClusterIcon(count: number): L.DivIcon {
  const size = count < 10 ? 36 : count < 50 ? 44 : 52;
  const color = "rgba(59, 130, 246, 0.85)";

  return L.divIcon({
    className: "cluster-icon",
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: ${color};
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: 700;
        font-size: ${count >= 100 ? 11 : 13}px;
        font-family: 'Fira Code', monospace;
        box-shadow: 0 2px 12px ${color};
        border: 3px solid rgba(255,255,255,0.5);
      ">${count}</div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

// Marker clustering component
function MarkerCluster({
  potholes,
  onSelectPothole,
}: {
  potholes: Pothole[];
  onSelectPothole: (p: Pothole) => void;
}) {
  const [clusters, setClusters] = useState<
    { center: [number, number]; count: number; points: Pothole[] }[]
  >([]);
  const map = useMap();
  const potholesRef = useRef(potholes);
  potholesRef.current = potholes;
  const clustersKeyRef = useRef("");

  const recomputeClusters = useCallback(() => {
    const zoom = map.getZoom();
    const bounds = map.getBounds();

    const gridSize = zoom >= 15 ? 0.001 : zoom >= 13 ? 0.005 : 0.02;
    const grid = new Map<
      string,
      { center: [number, number]; points: Pothole[] }
    >();

    potholesRef.current.forEach((p) => {
      if (!bounds.contains(L.latLng(p.latitude, p.longitude))) return;

      const gridKey = `${Math.floor(p.latitude / gridSize)}_${Math.floor(p.longitude / gridSize)}`;
      if (!grid.has(gridKey)) {
        grid.set(gridKey, { center: [p.latitude, p.longitude], points: [] });
      }
      grid.get(gridKey)!.points.push(p);
    });

    const newClusters = Array.from(grid.values())
      .map((g) => ({
        center: g.center as [number, number],
        count: g.points.length,
        points: g.points,
      }))
      .filter((c) => c.count > 0);

    // Bandingkan dengan key sederhana: jumlah cluster + jumlah total points
    const newKey = newClusters.map((c) => `${c.count}`).join(",");
    if (newKey !== clustersKeyRef.current) {
      clustersKeyRef.current = newKey;
      setClusters(newClusters);
    }
  }, [map]);

  useEffect(() => {
    recomputeClusters();

    map.on("zoomend", recomputeClusters);
    map.on("moveend", recomputeClusters);

    return () => {
      map.off("zoomend", recomputeClusters);
      map.off("moveend", recomputeClusters);
    };
  }, [recomputeClusters, map]);

  return (
    <>
      {clusters.map((cluster, i) => {
        if (cluster.count === 1) {
          const pothole = cluster.points[0];
          return (
            <Marker
              key={pothole.id}
              position={[pothole.latitude, pothole.longitude]}
              icon={createMarkerIcon()}
            >
              <Popup>
                <PotholePopup pothole={pothole} />
              </Popup>
            </Marker>
          );
        }

        return (
          <Marker
            key={`cluster-${i}`}
            position={cluster.center}
            icon={createClusterIcon(cluster.count)}
            eventHandlers={
              cluster.count < 6
                ? {}  // Tidak zoom, biarkan popup muncul
                : {
                    click: () => {
                      map.flyTo(cluster.center, map.getZoom() + 2, {
                        duration: 0.8,
                      });
                    },
                  }
            }
          >
            <Popup>
              {cluster.count < 6 ? (
                <ClusterPopup
                  points={cluster.points}
                  onSelectPothole={onSelectPothole}
                />
              ) : (
                <div
                  style={{
                    padding: "8px",
                    fontFamily: "'Fira Sans', sans-serif",
                  }}
                >
                  <p style={{ fontWeight: 600, fontSize: "14px", color: "#1e293b" }}>
                    {cluster.count} titik kerusakan
                  </p>
                  <p
                    style={{
                      fontSize: "12px",
                      color: "#64748b",
                      marginTop: "4px",
                    }}
                  >
                    Klik untuk zoom ke area ini
                  </p>
                </div>
              )}
            </Popup>
          </Marker>
        );
      })}
    </>
  );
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

        <MarkerCluster
          potholes={potholes}
          onSelectPothole={onSelectPothole}
        />
      </MapContainer>
    </div>
  );
}
