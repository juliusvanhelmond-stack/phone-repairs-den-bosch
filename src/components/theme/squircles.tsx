"use client";

import { useEffect } from "react";

/**
 * Safari and Firefox cannot draw corner-shape yet: load the squircle polyfill only there, after the
 * page has loaded so it does not touch markup React is still hydrating (client request 2026-12-15).
 */
export function Squircles() {
  useEffect(() => {
    if (CSS.supports("corner-shape", "squircle")) return;
    const start = () => void import("hyperellipse").then(({ registerHyperellipse }) => registerHyperellipse());
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
  }, []);
  return null;
}
