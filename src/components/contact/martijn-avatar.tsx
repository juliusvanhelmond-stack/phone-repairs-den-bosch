"use client";

import { useSyncExternalStore } from "react";
import { martijnAvatar } from "@/assets/photos/martijn-avatar";
import { cn } from "@/lib/utils";

/** WhatsApp is answered 7 days a week, 10:00-21:00 Dutch time (client request 2026-12-15). */
export function isWhatsAppOnline(now = new Date()) {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Europe/Amsterdam" }).format(now));
  return hour >= 10 && hour < 21;
}

const subscribe = () => () => {};

/**
 * Martijn's round photo with a bright green dot (brighter than the green behind it) during
 * WhatsApp hours and an orange one outside them. The dot only appears in the browser, so the
 * prerendered page never shows a stale status.
 */
export function MartijnAvatar({ size, className }: { size: number; className?: string }) {
  const online = useSyncExternalStore(subscribe, isWhatsAppOnline, () => null);
  return (
    <span className={cn("relative shrink-0", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny inline photo */}
      <img src={martijnAvatar} alt="" width={size} height={size} style={{ width: size, height: size }} className="rounded-full object-cover ring-2 ring-white" />
      {online !== null && (
        <span
          aria-hidden
          className={cn(
            "absolute -right-0.5 -bottom-0.5 size-3.5 rounded-full ring-2 ring-white",
            online ? "bg-[#50ff78] shadow-[0_0_8px_2px_rgba(80,255,120,0.75)]" : "bg-orange-500",
          )}
        />
      )}
    </span>
  );
}

/** Green (open) or orange (closed) status dot for the WhatsApp buttons, following the same opening hours; browser only. */
export function OpeningDot({ className }: { className?: string }) {
  const online = useSyncExternalStore(subscribe, isWhatsAppOnline, () => null);
  if (online === null) return null;
  return (
    <span
      aria-hidden
      className={cn(
        "absolute size-3 rounded-full ring-2 ring-white",
        online ? "bg-[#50ff78] shadow-[0_0_8px_2px_rgba(80,255,120,0.75)]" : "bg-orange-500",
        className,
      )}
    />
  );
}
