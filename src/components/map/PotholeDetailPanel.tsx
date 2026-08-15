"use client";

import { X } from "lucide-react";
import type { Pothole } from "@/types/pothole";
import { PotholePopup } from "./PotholePopup";

export function PotholeDetailPanel({
  pothole,
  onClose,
}: {
  pothole: Pothole;
  onClose: () => void;
}) {
  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm sm:hidden"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed right-4 top-20 z-50 w-[320px] max-h-[calc(100vh-120px)] overflow-y-auto rounded-2xl bg-white shadow-xl border border-gray-200/60 sm:right-6">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/5 text-gray-400 transition-colors hover:bg-black/10 hover:text-gray-600"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Content — re-use PotholePopup */}
        <PotholePopup pothole={pothole} />
      </div>
    </>
  );
}
