"use client";

import { useLiveContent } from "@/lib/use-live-content";

// Diagonal IN PROGRESS watermark across the whole site, controlled
// from the admin panel (Profile tab). Until live content loads, the
// static default applies, matching the previous always-on behavior.
export function InProgressWatermark() {
  const { showInProgressWatermark } = useLiveContent();

  if (!showInProgressWatermark) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center overflow-hidden select-none"
    >
      <span className="-rotate-[24deg] text-[13vw] font-black tracking-[0.08em] whitespace-nowrap text-amber-400/[0.16]">
        IN PROGRESS
      </span>
    </div>
  );
}
