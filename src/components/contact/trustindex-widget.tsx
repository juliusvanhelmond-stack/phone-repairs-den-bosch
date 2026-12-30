"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/components/i18n/locale-provider";

/**
 * The client's Trustindex carousel with Google reviews, shown without a tap (client request 2026-12-30). It loads when the
 * visitor gets near it, so it does not slow the top of the page down. The loader renders the widget next to its own
 * <script> tag, so the script goes into this container.
 */
export function TrustindexWidget({ widgetId, className }: { widgetId: string; className?: string }) {
  const { t } = useI18n();
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let nudge: ReturnType<typeof setInterval> | undefined;
    let tries = 0;
    const stop = (error: boolean) => {
      clearInterval(nudge);
      setFailed(error);
    };
    const load = () => {
      // Keeps Trustindex from adding its own review markup: the shop shows one rating to Google, Kiyoh's (2026-12-29).
      Object.assign(window, { tiSnippet: true });
      const script = document.createElement("script");
      script.src = "https://cdn.trustindex.io/loader.js?" + widgetId;
      script.async = true;
      script.onerror = () => stop(true);
      el.appendChild(script);
      // The loader waits for a mouse, touch or scroll event, then for the widget to be in view: without this the box
      // stays empty for a visitor who has stopped scrolling. Both of its lists listen to "wheel".
      nudge = setInterval(() => {
        if (el.innerText.trim()) return stop(false);
        const { top, bottom } = el.getBoundingClientRect();
        if (bottom < 0 || top > window.innerHeight) return;
        if (++tries > 60) stop(true);
        else window.dispatchEvent(new Event("wheel"));
      }, 250);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        load();
      },
      { rootMargin: "600px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      clearInterval(nudge);
      el.replaceChildren();
    };
  }, [widgetId]);

  // Blocked by an ad blocker, for example; the link to Google stands above it.
  if (failed) return <p role="status" className="text-sm text-muted">{t("De reviews laden hier niet. Bekijk ze op Google via de link hierboven.", "The reviews do not load here. See them on Google with the link above.")}</p>;
  return <div ref={ref} className={className} data-reviews-badge={widgetId} />;
}
