"use client";

import { useState } from "react";
import {
  SlidersHorizontal,
  Search,
  MapPin,
  Clock,
  ChevronDown,
  RotateCcw,
  CalendarRange,
  List,
} from "lucide-react";
import type { Pothole, PotholeFilters, PotholeStats } from "@/types/pothole";
import { formatDateShort, confidencePercent } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function Sidebar({
  open,
  onClose,
  potholes,
  stats,
  filters,
  onFiltersChange,
  onSelectPothole,
  isLoading,
}: {
  open: boolean;
  onClose: () => void;
  potholes: Pothole[];
  stats: PotholeStats;
  filters: PotholeFilters;
  onFiltersChange: (f: PotholeFilters) => void;
  onSelectPothole: (p: Pothole) => void;
  isLoading: boolean;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showList, setShowList] = useState(false);

  const filteredPotholes = potholes.filter((p) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.latitude.toString().includes(q) ||
      p.longitude.toString().includes(q) ||
      p.source?.toLowerCase().includes(q)
    );
  });

  const hasActiveFilter =
    filters.minConfidence > 0 ||
    filters.maxConfidence < 1 ||
    !!filters.startDate ||
    !!filters.endDate;

  return (
    <>
      {/* Backdrop mobile */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm sm:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-full w-[300px] flex-col transition-transform duration-300 ease-out",
          "sm:left-5 sm:top-[84px] sm:bottom-[96px] sm:h-auto sm:rounded-2xl",
          open
            ? "translate-x-0"
            : "-translate-x-full sm:-translate-x-[calc(100%+16px)]"
        )}
      >
        <div className="glass-dark flex h-full flex-col overflow-hidden sm:rounded-2xl">
          {/* ── Header ── */}
          <div
            className="flex items-center justify-between px-4 py-3.5"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
          >
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-xl"
                style={{ background: "rgba(59,130,246,0.12)" }}
              >
                <SlidersHorizontal className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-none text-white">
                  Panel Kontrol
                </p>
                <p className="mt-0.5 text-[10px] leading-none text-slate-500">
                  Filter &amp; pencarian data
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {hasActiveFilter && (
                <button
                  onClick={() =>
                    onFiltersChange({ minConfidence: 0, maxConfidence: 1 })
                  }
                  title="Reset filter"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white/5 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
              <span
                className="rounded-lg px-2.5 py-1 font-mono text-[11px] font-medium text-primary"
                style={{ background: "rgba(59,130,246,0.1)" }}
              >
                {stats.total} titik
              </span>
            </div>
          </div>

          {/* ── Scrollable body ── */}
          <div className="flex-1 space-y-2.5 overflow-y-auto p-3 scrollbar-thin">

            {/* Card: Confidence Score */}
            <div className="glass-dark rounded-xl p-4">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
                  <span className="text-xs font-semibold text-white">
                    Confidence Score
                  </span>
                </div>
                <span className="text-[10px] text-slate-500">
                  {confidencePercent(filters.minConfidence)} —{" "}
                  {confidencePercent(filters.maxConfidence)}
                </span>
              </div>

              <div className="space-y-4">
                {/* Min slider */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500">Min</span>
                    <span
                      className="rounded px-1.5 py-0.5 font-mono text-[10px] font-medium text-primary"
                      style={{ background: "rgba(59,130,246,0.12)" }}
                    >
                      {confidencePercent(filters.minConfidence)}
                    </span>
                  </div>
                  <div className="relative flex items-center">
                    <div
                      className="absolute h-1 rounded-full bg-primary/60"
                      style={{ width: `${filters.minConfidence * 100}%` }}
                    />
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={filters.minConfidence * 100}
                      onChange={(e) =>
                        onFiltersChange({
                          ...filters,
                          minConfidence: Number(e.target.value) / 100,
                        })
                      }
                      className="relative h-1 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-primary"
                    />
                  </div>
                </div>

                {/* Max slider */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500">Max</span>
                    <span
                      className="rounded px-1.5 py-0.5 font-mono text-[10px] font-medium text-primary"
                      style={{ background: "rgba(59,130,246,0.12)" }}
                    >
                      {confidencePercent(filters.maxConfidence)}
                    </span>
                  </div>
                  <div className="relative flex items-center">
                    <div
                      className="absolute h-1 rounded-full bg-primary/60"
                      style={{ width: `${filters.maxConfidence * 100}%` }}
                    />
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={filters.maxConfidence * 100}
                      onChange={(e) =>
                        onFiltersChange({
                          ...filters,
                          maxConfidence: Number(e.target.value) / 100,
                        })
                      }
                      className="relative h-1 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-primary"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Card: Rentang Waktu */}
            <div className="glass-dark rounded-xl p-4">
              <div className="mb-4 flex items-center gap-2">
                <CalendarRange className="h-3.5 w-3.5 text-accent" />
                <span className="text-xs font-semibold text-white">
                  Rentang Waktu
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1.5 block text-[10px] text-slate-500">
                    Dari
                  </label>
                  <input
                    type="date"
                    value={filters.startDate ?? ""}
                    onChange={(e) =>
                      onFiltersChange({
                        ...filters,
                        startDate: e.target.value || undefined,
                      })
                    }
                    className="w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-2 text-xs text-white transition-colors focus:outline-none focus:ring-1 focus:ring-primary [color-scheme:dark]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[10px] text-slate-500">
                    Sampai
                  </label>
                  <input
                    type="date"
                    value={filters.endDate ?? ""}
                    onChange={(e) =>
                      onFiltersChange({
                        ...filters,
                        endDate: e.target.value || undefined,
                      })
                    }
                    className="w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-2 text-xs text-white transition-colors focus:outline-none focus:ring-1 focus:ring-primary [color-scheme:dark]"
                  />
                </div>
              </div>
            </div>

            {/* Card: Daftar Titik */}
            <div className="glass-dark rounded-xl">
              {/* Toggle header */}
              <button
                onClick={() => setShowList(!showList)}
                className="flex w-full items-center justify-between rounded-xl px-4 py-3.5 transition-colors hover:bg-white/5"
              >
                <div className="flex items-center gap-2">
                  <List className="h-3.5 w-3.5 text-blue-400" />
                  <span className="text-xs font-semibold text-white">
                    Daftar Titik
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                    {filteredPotholes.length}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 text-slate-500 transition-transform duration-200",
                      showList && "rotate-180"
                    )}
                  />
                </div>
              </button>

              {/* Expanded content */}
              {showList && (
                  <div className="border-t border-white/10 px-3 pb-3">
                  {/* Search */}
                  <div className="relative my-2.5">
                    <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-600" />
                    <input
                      type="text"
                      placeholder="Cari koordinat..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full rounded-lg border border-white/10 bg-black/30 py-2.5 pl-9 pr-3 text-xs text-white placeholder-slate-600 transition-colors focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>

                  {/* List */}
                  <div className="max-h-[260px] space-y-1 overflow-y-auto scrollbar-thin">
                    {isLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                      </div>
                    ) : filteredPotholes.length === 0 ? (
                      <div className="py-8 text-center">
                        <MapPin className="mx-auto mb-2 h-5 w-5 text-slate-700" />
                        <p className="text-xs text-slate-600">
                          Tidak ada data
                        </p>
                      </div>
                    ) : (
                      filteredPotholes.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => onSelectPothole(p)}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-all duration-150 hover:bg-white/5"
                        >
                          <div className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-red-400" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate font-mono text-[11px] text-white/75">
                                {p.latitude.toFixed(4)},{" "}
                                {p.longitude.toFixed(4)}
                              </span>
                              <span className="flex-shrink-0 font-mono text-[10px] font-semibold text-primary">
                                {confidencePercent(p.confidenceScore)}
                              </span>
                            </div>
                            <div className="mt-0.5 flex items-center gap-1 text-[10px] text-slate-600">
                              <Clock className="h-2.5 w-2.5" />
                              <span>{formatDateShort(p.timestamp)}</span>
                            </div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── Footer ── */}
          <div
            className="px-4 py-2.5"
            style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
          >
            <p className="text-center text-[10px] text-slate-700">
              GIS Pothole Detection · Kec. Genuk
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
