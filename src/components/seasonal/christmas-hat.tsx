"use client";

import { useId, useSyncExternalStore } from "react";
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

/** Santa hat with a floppy tip, shaded fur trim and a fluffy pompon; place it in a `relative` parent and position it with `className`. */
export function ChristmasHat({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  if (!useChristmas()) return null;
  return (
    <svg
      viewBox="0 0 48 40"
      aria-hidden
      className={cn("pointer-events-none absolute drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.4)]", className)}
    >
      <defs>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff4a45" />
          <stop offset="0.55" stopColor="#e2171f" />
          <stop offset="1" stopColor="#a30d18" />
        </linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dfe6ea" />
        </linearGradient>
        <radialGradient id={`${id}p`} cx="0.38" cy="0.33" r="0.75">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d3dce1" />
        </radialGradient>
      </defs>
      {/* hat body: cone whose tip flops over to the right */}
      <path
        d="M6 33 C6 16 17 5 30 6.5 C37 7.3 42 12 43 19 C40 15.5 36 14.5 32.5 16 C33.5 22.5 38 28.5 44 33 Z"
        fill={`url(#${id}r)`}
        stroke="#8c0a14"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* soft highlight and fold */}
      <path d="M11 29 C11.5 18 19 10 28 9.5" fill="none" stroke="#ff8a82" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
      <path d="M32.5 16 C34 21 37 25 40 28" fill="none" stroke="#8c0a14" strokeWidth="0.8" opacity="0.45" />
      {/* fur trim */}
      <rect x="2" y="28.5" width="46" height="9" rx="4.5" fill={`url(#${id}f)`} stroke="#aab4ba" strokeWidth="0.9" />
      <path d="M7 34 h5 M16 33 h6 M26 34.5 h5 M35 33.5 h5" stroke="#c4cdd2" strokeWidth="1.1" strokeLinecap="round" />
      {/* pompon on the flopped tip */}
      <circle cx="43" cy="19.5" r="5" fill={`url(#${id}p)`} stroke="#aab4ba" strokeWidth="0.9" />
    </svg>
  );
}
