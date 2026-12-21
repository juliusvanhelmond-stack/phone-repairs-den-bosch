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
    // Late on purpose: the Trustindex scripts (about 50 KiB) otherwise compete with the hero image and hydration
    // (PageSpeed 2026-12-16: LCP 4.4 s, TBT 440 ms). The box around the widget has a fixed size, so no layout shift.
    const insert = () => {
      if (el.querySelector("script")) return;
      const script = document.createElement("script");
      script.src = 'https://cdn.trustindex.io/loader.js?' + widgetId;
      script.defer = true;
      script.async = true;
      el.appendChild(script);
    };
    // Wait for the first touch/scroll/key or 10 s, whichever comes first: the widget repaints the bar while PageSpeed is
    // still measuring (Speed Index 4.7 s on mobile, 2026-12-18). The "G" and the box are already in place.
    const events = ["pointerdown", "scroll", "keydown", "touchstart"] as const;
    function run() {
      cleanup();
      insert();
    }
    function cleanup() {
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, run));
    }
    const timer = window.setTimeout(run, 10000);
    events.forEach((e) => window.addEventListener(e, run, { once: true, passive: true }));
    return () => {
      cleanup();
      el.replaceChildren();
    };
  }, [widgetId]);

  return <div ref={ref} className={className} data-reviews-badge={widgetId} />;
}
