import { ArrowUpRight } from "lucide-react";
import { GoogleMark } from "@/components/contact/google-mark";
import { Button } from "@/components/ui/button";
import { getI18n } from "@/lib/i18n-server";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * The shop's Google Maps card (name, rating, route; client request 2026-10-21), shown without a tap (Martijn, 2026-12-30).
 * `loading="lazy"`: the browser fetches the map when the visitor gets near it, so it does not slow the top of the page down.
 */
export async function MapEmbed({ className, appleMaps = false }: { className?: string; appleMaps?: boolean }) {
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
      {/* Above Google's own satellite button and logo, which must stay visible; the map stays draggable beside the buttons. */}
      <div className="pointer-events-none absolute inset-x-3 bottom-16 flex flex-wrap gap-2 *:pointer-events-auto">
        <Button asChild variant="secondary" className="h-11">
          <a href={site.navigateUrl} target="_blank" rel="noopener noreferrer">
            {/* Google asks for its G in full colour on white, also when the button turns green. */}
            {appleMaps && (
              <span className="-ml-1 grid size-6 place-items-center rounded-full bg-white">
                <GoogleMark className="size-4" />
              </span>
            )}
            {t("Route in Google Maps", "Route in Google Maps")}
            <ArrowUpRight aria-hidden />
          </a>
        </Button>
        {/* Contact page only; the logos tell the two buttons apart (Martijn, 2027-01-01). */}
        {appleMaps && (
          <Button asChild variant="secondary" className="group h-11">
            <a href={site.appleNavigateUrl} target="_blank" rel="noopener noreferrer">
              <span
                aria-hidden
                className="-mt-0.5 size-5 bg-ink transition-colors group-hover:bg-white [mask:url(/brand/apple-mark.svg)_center/contain_no-repeat]"
              />
              {t("Route in Apple Kaarten", "Route in Apple Maps")}
              <ArrowUpRight aria-hidden />
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}
