"use client";

import { useEffect } from "react";

const PX_PER_SECOND = 60;

/**
 * Makes the logo bands (`.marquee-track` with one list) endless once the visitor gets near them: two equal halves of
 * copies, each at least as wide as the screen, and the same speed for every band. With reduced motion the row stays single.
 */
export function Marquee() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const list = target.firstElementChild as HTMLElement | null;
          if (!isIntersecting || !list) continue;
          io.unobserve(target);
          const half = Math.ceil(Math.max(screen.width, innerWidth) / list.offsetWidth);
          for (let i = 1; i < half * 2; i++) {
            const copy = list.cloneNode(true) as HTMLElement;
            copy.setAttribute("aria-hidden", "true");
            copy.querySelectorAll("a").forEach((a) => (a.tabIndex = -1));
            target.append(copy);
          }
          (target as HTMLElement).style.animationDuration = `${(half * list.offsetWidth) / PX_PER_SECOND}s`;
        }
      },
      { rootMargin: "400px" },
    );
    const tracks = document.querySelectorAll(".marquee-track");
    tracks.forEach((track) => io.observe(track));
    return () => {
      io.disconnect();
      tracks.forEach((track) => track.querySelectorAll(":scope > [aria-hidden]").forEach((copy) => copy.remove()));
    };
  }, []);
  return null;
}
