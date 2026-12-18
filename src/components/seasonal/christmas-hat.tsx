"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

// Shown until the end of 26 December (shop time); decided in the browser, so it vanishes without a new deploy.
const END = "2026-12-27";

const noop = () => () => {};
const isChristmas = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Amsterdam" }).format(new Date()) < END;

// Server snapshot is false, so the hat only appears after hydration.
function useChristmas() {
  return useSyncExternalStore(noop, isChristmas, () => false);
}

/** Small Santa hat; place it inside a `relative` parent and position it with `className`. */
export function ChristmasHat({ className }: { className?: string }) {
  if (!useChristmas()) return null;
  return (
    <svg viewBox="0 0 40 32" aria-hidden className={cn("pointer-events-none absolute drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]", className)}>
      <path d="M3 28 C4 10 16 2 28 6 C27 12 31 20 37 28 Z" fill="#e0141c" stroke="#7a0a10" strokeWidth="1.2" strokeLinejoin="round" />
      <rect x="1" y="24" width="38" height="7" rx="3.5" fill="#fff" stroke="#9a9a9a" strokeWidth="1" />
      <circle cx="29" cy="5.5" r="4" fill="#fff" stroke="#9a9a9a" strokeWidth="1" />
    </svg>
  );
}
