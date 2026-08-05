"use client";

import type { Pothole } from "@/types/pothole";
import { formatDate, confidencePercent } from "@/lib/utils";

export function PotholePopup({ pothole }: { pothole: Pothole }) {
  return (
    <div
      className="w-[300px] overflow-hidden"
      style={{ fontFamily: "'Fira Sans', sans-serif" }}
    >
      {/* Image */}
      {pothole.imageUrl && (
        <div className="relative h-[160px] w-full overflow-hidden">
          <img
            src={pothole.imageUrl}
            alt="Bukti kerusakan jalan"
            className="h-full w-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080c18] via-transparent to-transparent" />
        </div>
      )}

      {/* Content */}
      <div className="space-y-3 bg-transparent px-4 pb-4 pt-1">
        {/* Confidence Score */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
            <span>Confidence Score</span>
            <span className="font-mono text-sm font-semibold text-primary">
              {confidencePercent(pothole.confidenceScore)}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${pothole.confidenceScore * 100}%` }}
            />
          </div>
          <p className="mt-1.5 text-[10px] text-slate-500">
            Tingkat kepercayaan model AI terhadap deteksi ini
          </p>
        </div>

        {/* Coordinates */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-white/[0.04] px-3 py-2.5">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">
              Latitude
            </p>
            <p className="mt-0.5 font-mono text-xs font-medium text-white">
              {pothole.latitude.toFixed(6)}
            </p>
          </div>
          <div className="rounded-lg bg-white/[0.04] px-3 py-2.5">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">
              Longitude
            </p>
            <p className="mt-0.5 font-mono text-xs font-medium text-white">
              {pothole.longitude.toFixed(6)}
            </p>
          </div>
        </div>

        {/* Timestamp */}
        <div className="flex items-center gap-2 rounded-lg bg-white/[0.04] px-3 py-2.5">
          <svg
            className="h-3.5 w-3.5 text-slate-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 6v6l4 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span className="text-xs text-slate-300">
            {formatDate(pothole.timestamp)}
          </span>
        </div>
      </div>
    </div>
  );
}
