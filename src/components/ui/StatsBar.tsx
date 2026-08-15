"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CalendarDays, TrendingUp } from "lucide-react";
import type { PotholeStats } from "@/types/pothole";
import { formatNumber } from "@/lib/utils";

function AnimatedNumber({
  value,
  duration = 600,
}: {
  value: number;
  duration?: number;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const start = display;
    const diff = value - start;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + diff * eased));
      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [value, duration]);

  return <>{formatNumber(display)}</>;
}

export function StatsBar({ stats }: { stats: PotholeStats }) {
  const cards = [
    {
      icon: AlertTriangle,
      label: "Total Titik",
      value: stats.total,
      color: "text-primary",
      bg: "bg-primary/10",
      border: "border-primary/20",
    },
    {
      icon: CalendarDays,
      label: "Hari Ini",
      value: stats.todayCount,
      color: "text-accent",
      bg: "bg-accent/10",
      border: "border-accent/20",
    },
    {
      icon: TrendingUp,
      label: "Rata-rata Confidence",
      value: Math.round(stats.avgConfidence * 100),
      suffix: "%",
      color: "text-blue-600",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
    },
  ];

  return (
    <div className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 sm:bottom-6">
      <div className="glass flex items-center gap-2 rounded-2xl p-2 shadow-sm sm:gap-3 sm:p-2.5">
        {cards.map((card) => (
          <div
            key={card.label}
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3 ${card.bg} border ${card.border} transition-all duration-300 hover:scale-[1.02]`}
          >
            <card.icon className={`h-4 w-4 ${card.color} sm:h-5 sm:w-5`} />
            <div className="min-w-0">
              <p className="text-[10px] text-gray-500 sm:text-xs">
                {card.label}
              </p>
              <p className={`font-mono text-sm font-bold ${card.color} sm:text-lg`}>
                <AnimatedNumber value={card.value} />
                {card.suffix && (
                  <span className="text-xs text-blue-500/70">%</span>
                )}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
