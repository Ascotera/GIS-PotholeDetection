"use client";

import dynamic from "next/dynamic";
import { useState, useCallback, useEffect } from "react";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { Header } from "@/components/ui/Header";
import { StatsBar } from "@/components/ui/StatsBar";
import { PotholeDetailPanel } from "@/components/map/PotholeDetailPanel";
import type { Pothole, PotholeFilters, PotholeStats } from "@/types/pothole";

const MapCanvas = dynamic(
  () => import("@/components/map/MapCanvas").then((mod) => mod.MapCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground font-mono">
            Memuat peta...
          </p>
        </div>
      </div>
    ),
  }
);

export default function HomePage() {
  const [potholes, setPotholes] = useState<Pothole[]>([]);
  const [stats, setStats] = useState<PotholeStats>({
    total: 0,
    todayCount: 0,
    avgConfidence: 0,
  });
  const [filters, setFilters] = useState<PotholeFilters>({
    minConfidence: 0,
    maxConfidence: 1,
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPothole, setSelectedPothole] = useState<Pothole | null>(null);

  const fetchPotholes = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        minConfidence: String(filters.minConfidence),
        maxConfidence: String(filters.maxConfidence),
      });
      if (filters.startDate) params.set("startDate", filters.startDate);
      if (filters.endDate) params.set("endDate", filters.endDate);

      const res = await fetch(`/api/potholes?${params.toString()}`);
      const json = await res.json();

      if (json.success) {
        setPotholes(json.data);
        setStats(json.stats);
      }
    } catch (err) {
      console.error("Failed to fetch potholes:", err);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchPotholes();
  }, [fetchPotholes]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-gray-50">
      <Header
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        isSyncing={isLoading}
      />

      <MapCanvas
        potholes={potholes}
        onSelectPothole={setSelectedPothole}
      />

      <StatsBar stats={stats} />

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        potholes={potholes}
        stats={stats}
        filters={filters}
        onFiltersChange={setFilters}
        onSelectPothole={setSelectedPothole}
        isLoading={isLoading}
      />

      {/* Detail Panel — muncul saat pothole dipilih dari cluster list */}
      {selectedPothole && (
        <PotholeDetailPanel
          pothole={selectedPothole}
          onClose={() => setSelectedPothole(null)}
        />
      )}
    </main>
  );
}
