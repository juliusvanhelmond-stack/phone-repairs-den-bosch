"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/components/i18n/locale-provider";
import { Button } from "@/components/ui/button";

/**
 * The client's Trustindex carousel with Google reviews, loaded after a tap only (client's choice 2026-12-29). The loader
 * renders the widget next to its own <script> tag, so the script goes into this container.
 */
export function TrustindexWidget({ widgetId, className }: { widgetId: string; className?: string }) {
  const { t } = useI18n();
  const [shown, setShown] = useState(false);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!shown || !el) return;
    const script = document.createElement("script");
    script.src = "https://cdn.trustindex.io/loader.js?" + widgetId;
    script.async = true;
    script.onerror = () => setFailed(true);
    el.appendChild(script);
    el.focus();
    // The loader waits for a mouse, touch or scroll event after the tap, then for the widget to be in view: without this
    // the box stays empty until the visitor scrolls. Both of its lists listen to "wheel".
    const started = Date.now();
    const nudge = setInterval(() => {
      if (el.innerText.trim()) clearInterval(nudge);
      else if (Date.now() - started > 15000) setFailed(true);
      else window.dispatchEvent(new Event("wheel"));
    }, 250);
    return () => {
      clearInterval(nudge);
      el.replaceChildren();
    };
  }, [shown, widgetId]);

  if (!shown)
    return (
      <Button variant="secondary" onClick={() => setShown(true)}>
        {t("Toon Google-reviews", "Show Google reviews")}
      </Button>
    );
  // Blocked by an ad blocker, for example; the link to Google stands above it.
  if (failed) return <p role="status" className="text-sm text-muted">{t("De reviews laden hier niet. Bekijk ze op Google via de link hierboven.", "The reviews do not load here. See them on Google with the link above.")}</p>;
  return <div ref={ref} tabIndex={-1} className={className} data-reviews-badge={widgetId} />;
}
