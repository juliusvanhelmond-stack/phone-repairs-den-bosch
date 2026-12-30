"use client";

import { useSyncExternalStore } from "react";
import { martijnAvatar } from "@/assets/photos/martijn-avatar";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Today's row of the shop's opening hours (CMS), by the Dutch date. */
export function shopToday(now = new Date()) {
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Amsterdam", weekday: "short" }).format(now));
  return site.openingHours.days.find((x) => x.day === day);
}

/** Open per the shop's opening hours (CMS, per weekday), Dutch time: Friday closes at 17:00. */
function isWhatsAppOnline(now = new Date()) {
  const d = shopToday(now);
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Amsterdam", hourCycle: "h23", hour: "2-digit", minute: "2-digit" }).format(now);
  return !!d && !d.closed && time >= d.opens && time < d.closes;
}

/** Re-checks every minute so the dot turns red at closing time without a reload. */
const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 60_000);
  return () => clearInterval(id);
};

/** null until the browser knows the time, so the prerendered page never shows a stale status. */
export const useWhatsAppOnline = () => useSyncExternalStore(subscribe, isWhatsAppOnline, () => null);

/**
 * Martijn's photo (a squircle, client request 2026-12-30) with a bright green dot (brighter than
 * the green behind it) during WhatsApp hours and a red one outside them. The dot only appears in
 * the browser, so the prerendered page never shows a stale status.
 */
export function MartijnAvatar({ size, className, showDot = true }: { size: number; className?: string; showDot?: boolean }) {
  const online = useWhatsAppOnline();
  return (
    <span className={cn("relative shrink-0", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny inline photo */}
      <img src={martijnAvatar} alt="" width={size} height={size} style={{ width: size, height: size }} className="rounded-2xl object-cover ring-2 ring-white" />
      {showDot && online !== null && (
        <span
          aria-hidden
          className={cn(
            "absolute top-0 right-0 size-3 rounded-full [corner-shape:round] ring-2 ring-accent-strong",
            online ? "bg-[#50ff78] shadow-[0_0_8px_2px_rgba(80,255,120,0.75)]" : "bg-[#ff3b3b] shadow-[0_0_8px_2px_rgba(255,59,59,0.75)]",
          )}
        />
      )}
    </span>
  );
}

/** Green (open) or red (closed) corner badge on the WhatsApp buttons, like an iPhone notification badge, following the same opening hours; browser only. */
export function OpeningDot({ className }: { className?: string }) {
  const online = useWhatsAppOnline();
  if (online === null) return null;
  return (
    <span
      aria-hidden
      className={cn(
        "absolute size-3 rounded-full [corner-shape:round]",
        online ? "bg-[#50ff78] shadow-[0_0_8px_2px_rgba(80,255,120,0.75)]" : "bg-[#ff3b3b] shadow-[0_0_8px_2px_rgba(255,59,59,0.75)]",
        className,
      )}
    />
  );
}
