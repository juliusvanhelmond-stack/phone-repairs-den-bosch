"use client";

import { useEffect, useRef } from "react";

/**
 * Trustindex widget (Google reviews: the badge or the review carousel), as on the current site.
 * The loader renders the widget next to its own <script> tag, so the script is
 * inserted into this container on mount. Score and count come from Trustindex.
 */
export function TrustindexBadge({ widgetId, className }: { widgetId: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Only after the page has loaded: the Trustindex scripts (about 50 KiB) otherwise compete with the hero image and
    // hydration (PageSpeed 2026-12-16: LCP 4.4 s, TBT 440 ms). The box around the widget has a fixed size, so no layout shift.
    const insert = () => {
      if (el.querySelector("script")) return;
      const script = document.createElement("script");
      script.src = 'https://cdn.trustindex.io/loader.js?' + widgetId;
      script.defer = true;
      script.async = true;
      el.appendChild(script);
    };
    let timer: number | undefined;
    const start = () => {
      timer = window.setTimeout(insert, 1000);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", start);
      el.replaceChildren();
    };
  }, [widgetId]);

  return <div ref={ref} className={className} data-reviews-badge={widgetId} />;
}
