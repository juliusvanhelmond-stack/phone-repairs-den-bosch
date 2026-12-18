"use client";

import { useEffect } from "react";

const PX_PER_SECOND = 60;

/** Gives every logo band the same speed in px/s (the bands differ in length): duration = one copy's width / speed. */
export function MarqueeSpeed() {
  useEffect(() => {
    const tracks = document.querySelectorAll<HTMLElement>(".marquee-track");
    const ro = new ResizeObserver((entries) => {
      for (const e of entries)
        (e.target as HTMLElement).style.animationDuration =
          `${e.target.scrollWidth / 2 / PX_PER_SECOND}s`;
    });
    tracks.forEach((t) => ro.observe(t));
    return () => ro.disconnect();
  }, []);
  return null;
}
