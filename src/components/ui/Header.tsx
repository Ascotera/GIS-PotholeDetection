"use client";

import { Menu, X, Wifi, WifiOff, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export function Header({
  sidebarOpen,
  onToggleSidebar,
  isSyncing,
}: {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  isSyncing: boolean;
}) {
  return (
    <header className="fixed left-0 right-0 top-0 z-50">
      <div className="glass mx-3 mt-3 flex items-center justify-between rounded-2xl px-4 py-3 shadow-sm sm:mx-5 sm:px-6">
        {/* Left: Logo + Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-200",
              "hover:bg-gray-100 active:scale-95",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            )}
            aria-label={sidebarOpen ? "Tutup sidebar" : "Buka sidebar"}
          >
            {sidebarOpen ? (
              <X className="h-4 w-4 text-gray-700" />
            ) : (
              <Menu className="h-4 w-4 text-gray-700" />
            )}
          </button>

          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <MapPin className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-gray-900 sm:text-base">
                GIS Pothole Detection
              </h1>
              <p className="text-[10px] text-gray-500 sm:text-xs">
                Kecamatan Genuk, Semarang
              </p>
            </div>
          </div>
        </div>

        {/* Right: Status */}
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full bg-gray-100 px-3 py-1.5 sm:flex">
            {isSyncing ? (
              <div className="h-2 w-2 animate-pulse rounded-full bg-yellow-400" />
            ) : (
              <div className="h-2 w-2 rounded-full bg-accent shadow-[0_0_8px_rgba(34,197,94,0.3)]" />
            )}
            <span className="font-mono text-[11px] text-gray-500">
              {isSyncing ? "Syncing..." : "Connected"}
            </span>
            {isSyncing ? (
              <WifiOff className="h-3 w-3 text-yellow-400" />
            ) : (
              <Wifi className="h-3 w-3 text-accent" />
            )}
          </div>

          <div className="hidden h-6 w-px bg-gray-200 sm:block" />

          <div className="hidden rounded-lg bg-primary/10 px-3 py-1.5 sm:block">
            <span className="font-mono text-[11px] text-primary">
              v1.0.3
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
