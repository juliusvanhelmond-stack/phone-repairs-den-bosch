import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getI18n } from "@/lib/i18n-server";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * The shop's Google Maps card (name, rating, route; client request 2026-10-21), shown without a tap (Martijn, 2026-12-30).
 * `loading="lazy"`: the browser fetches the map when the visitor gets near it, so it does not slow the top of the page down.
 */
export async function MapEmbed({ className }: { className?: string }) {
  const { t } = await getI18n();
  return (
    <div className={cn("relative h-full min-h-72 overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-line", className)}>
      <iframe
        src={site.mapEmbedUrl}
        title={t("Phone Repairs op Google Maps", "Phone Repairs on Google Maps")}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="absolute inset-0 size-full border-0"
      />
      {/* Above Google's own satellite button and logo, which must stay visible. */}
      <Button asChild variant="secondary" className="absolute bottom-16 left-3 h-11">
        <a href={site.navigateUrl} target="_blank" rel="noopener noreferrer">
          {t("Route in Google Maps", "Route in Google Maps")}
          <ArrowUpRight aria-hidden />
        </a>
      </Button>
    </div>
  );
}
