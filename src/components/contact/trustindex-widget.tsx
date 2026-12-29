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
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!shown || !el) return;
    const script = document.createElement("script");
    script.src = "https://cdn.trustindex.io/loader.js?" + widgetId;
    script.async = true;
    el.appendChild(script);
    el.focus();
    return () => el.replaceChildren();
  }, [shown, widgetId]);

  if (!shown)
    return (
      <Button variant="secondary" onClick={() => setShown(true)}>
        {t("Toon Google-reviews", "Show Google reviews")}
      </Button>
    );
  return <div ref={ref} tabIndex={-1} className={className} data-reviews-badge={widgetId} />;
}
