"use client";

import { ArrowUpRight, MapPin } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/components/i18n/locale-provider";
import { Button } from "@/components/ui/button";
import { fullAddress, site } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * The shop's Google Maps card (name, rating, route; client request 2026-10-21). Google's map loads after a tap only
 * (client's choice 2026-12-29): no data to Google and no heavy map before the visitor asks for it.
 */
export function MapEmbed({ className }: { className?: string }) {
  const { t } = useI18n();
  const [shown, setShown] = useState(false);
  const route = (
    <Button asChild variant="secondary" className={shown ? "absolute bottom-4 left-4 h-11" : undefined}>
      <a href={site.navigateUrl} target="_blank" rel="noopener noreferrer">
        {t("Route in Google Maps", "Route in Google Maps")}
        <ArrowUpRight aria-hidden />
      </a>
    </Button>
  );
  return (
    <div className={cn("relative h-full min-h-72 overflow-hidden rounded-[var(--radius-card)] ring-1 ring-line", shown ? "tone-light bg-white" : "grid place-items-center bg-mist p-6 text-center", className)}>
      {shown ? (
        <>
          <iframe
            ref={(el) => el?.focus()}
            src={site.mapEmbedUrl}
            title={t("Phone Repairs op Google Maps", "Phone Repairs on Google Maps")}
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="absolute inset-0 size-full border-0"
          />
          {route}
        </>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <span className="grid size-14 place-items-center rounded-full bg-accent text-white">
            <MapPin className="size-6" aria-hidden />
          </span>
          <p className="text-base font-semibold text-balance text-ink">{fullAddress}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={() => setShown(true)}>{t("Toon kaart", "Show map")}</Button>
            {route}
          </div>
          <p className="max-w-xs text-sm text-pretty text-muted">
            {t("De kaart is van Google en laadt pas als je op de knop tikt.", "The map is by Google and only loads when you tap the button.")}
          </p>
        </div>
      )}
    </div>
  );
}
