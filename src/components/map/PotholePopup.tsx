"use client";

import { useRef, useState, useEffect } from "react";
import type { Pothole, BoundingBox } from "@/types/pothole";
import { formatDate, confidencePercent } from "@/lib/utils";

function BoundingBoxOverlay({
  boxes,
  imageRef,
}: {
  boxes: BoundingBox[];
  imageRef: React.RefObject<HTMLImageElement | null>;
}) {
  const [dims, setDims] = useState<{ w: number; h: number; naturalW: number; naturalH: number } | null>(null);

  useEffect(() => {
    const img = imageRef.current;
    if (!img) return;

    const update = () => {
      if (img.naturalWidth && img.naturalHeight) {
        setDims({
          w: img.clientWidth,
          h: img.clientHeight,
          naturalW: img.naturalWidth,
          naturalH: img.naturalHeight,
        });
      }
    };

    if (img.complete) update();
    img.addEventListener("load", update);
    return () => img.removeEventListener("load", update);
  }, [imageRef]);

  if (!dims || !boxes.length) return null;

  const scaleX = dims.w / dims.naturalW;
  const scaleY = dims.h / dims.naturalH;

  return (
    <svg
      className="absolute inset-0 h-full w-full pointer-events-none"
      viewBox={`0 0 ${dims.w} ${dims.h}`}
    >
      {boxes.map((box, i) => {
        const x = box.x1 * scaleX;
        const y = box.y1 * scaleY;
        const w = (box.x2 - box.x1) * scaleX;
        const h = (box.y2 - box.y1) * scaleY;
        const color = "#EF4444";

        return (
          <g key={i}>
            {/* Bounding box rectangle */}
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              fill="none"
              stroke={color}
              strokeWidth={2}
              strokeDasharray="4 2"
              rx={2}
            />
            {/* Corner dots */}
            <circle cx={x} cy={y} r={3} fill={color} />
            <circle cx={x + w} cy={y} r={3} fill={color} />
            <circle cx={x} cy={y + h} r={3} fill={color} />
            <circle cx={x + w} cy={y + h} r={3} fill={color} />
            {/* Label */}
            <rect
              x={x}
              y={y - 16}
              width={Math.max(w, 60)}
              height={16}
              fill={color}
              rx={2}
            />
            <text
              x={x + 4}
              y={y - 4}
              fill="white"
              fontSize={10}
              fontFamily="'Fira Code', monospace"
              fontWeight={600}
            >
              {box.class_name} {(box.confidence * 100).toFixed(0)}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function PotholePopup({ pothole }: { pothole: Pothole }) {
  const imageRef = useRef<HTMLImageElement>(null);
  const boxes = pothole.boundingBoxes ?? [];

  return (
    <div
      className="w-[300px] overflow-hidden"
      style={{ fontFamily: "'Fira Sans', sans-serif" }}
    >
      {/* Image + Bounding Boxes */}
      {pothole.imageUrl && (
        <div className="relative h-[160px] w-full overflow-hidden">
          <img
            ref={imageRef}
            src={pothole.imageUrl}
            alt="Bukti kerusakan jalan"
            className="h-full w-full object-cover"
            loading="lazy"
          />
          {boxes.length > 0 && (
            <BoundingBoxOverlay boxes={boxes} imageRef={imageRef} />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#080c18] via-transparent to-transparent" />
          {/* Bounding box count badge */}
          {boxes.length > 0 && (
            <div className="absolute top-2 right-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-mono font-semibold text-red-400 backdrop-blur-sm">
              {boxes.length} box{boxes.length > 1 ? "es" : ""}
            </div>
          )}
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

        {/* Bounding Boxes Detail */}
        {boxes.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">
              Bounding Boxes ({boxes.length})
            </p>
            <div className="max-h-[80px] space-y-1 overflow-y-auto">
              {boxes.map((box, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-md bg-white/[0.04] px-2.5 py-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="inline-block h-2 w-2 rounded-full bg-red-500" />
                    <span className="text-[11px] font-medium text-slate-300">
                      {box.class_name}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">
                    {(box.confidence * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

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
