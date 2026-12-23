"use client";

import { Analytics } from "@vercel/analytics/next";
import { track } from "@vercel/analytics";
import { useEffect } from "react";

/**
 * Cookieless visitor statistics, plus one event per WhatsApp or phone click.
 * Needs Web Analytics switched on in the Vercel project; the click events also need the Pro plan.
 */
export function Statistics() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const href = (e.target as Element).closest("a")?.getAttribute("href") ?? "";
      if (href.startsWith("https://wa.me/")) track("WhatsApp", { page: location.pathname });
      else if (href.startsWith("tel:")) track("Bellen", { page: location.pathname });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return <Analytics />;
}
