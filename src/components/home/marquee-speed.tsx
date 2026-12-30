"use client";

import { useEffect } from "react";

const PX_PER_SECOND = 60;

/** Gives every logo band the same speed in px/s (the bands differ in length): duration = one copy's width / speed. */
export function MarqueeSpeed() {
  useEffect(() => {
    const ro = new ResizeObserver((entries) => {
      for (const e of entries)
        (e.target as HTMLElement).style.animationDuration =
          `${e.target.scrollWidth / 2 / PX_PER_SECOND}s`;
    });
    document.querySelectorAll<HTMLElement>(".marquee-track").forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, []);
  return null;
}
