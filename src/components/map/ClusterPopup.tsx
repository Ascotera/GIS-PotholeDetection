"use client";

import { MapPin, Clock } from "lucide-react";
import type { Pothole } from "@/types/pothole";
import { formatDateShort, confidencePercent } from "@/lib/utils";

export function ClusterPopup({
  points,
  onSelectPothole,
}: {
  points: Pothole[];
  onSelectPothole: (p: Pothole) => void;
}) {
  return (
    <div
      className="w-[280px] max-h-[320px] overflow-hidden"
      style={{ fontFamily: "'Fira Sans', sans-serif" }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-2 px-4 py-3"
        style={{ borderBottom: "1px solid rgba(0,0,0,0.06)" }}
      >
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
          <MapPin className="h-3.5 w-3.5 text-primary" />
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">
            {points.length} Titik Kerusakan
          </p>
          <p className="text-[10px] text-gray-500">Klik untuk lihat detail</p>
        </div>
      </div>

      {/* List */}
      <div className="max-h-[250px] overflow-y-auto">
        {points.map((p, i) => (
          <button
            key={p.id}
            onClick={() => onSelectPothole(p)}
            className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-gray-50"
            style={{
              borderBottom: i < points.length - 1 ? "1px solid rgba(0,0,0,0.04)" : "none",
            }}
          >
            <div className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-red-400" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-mono text-[11px] text-gray-600">
                  {p.latitude.toFixed(4)}, {p.longitude.toFixed(4)}
                </span>
                <span className="flex-shrink-0 font-mono text-[10px] font-semibold text-primary">
                  {confidencePercent(p.confidenceScore)}
                </span>
              </div>
              <div className="mt-0.5 flex items-center gap-1 text-[10px] text-gray-400">
                <Clock className="h-2.5 w-2.5" />
                <span>{formatDateShort(p.timestamp)}</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
