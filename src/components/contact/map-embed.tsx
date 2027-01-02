import { RouteButtons } from "@/components/contact/route-buttons";
import { getI18n } from "@/lib/i18n-server";
import { site } from "@/lib/site";

/**
 * The shop's Google Maps card (name, rating, route; client request 2026-10-21), shown without a tap (Martijn, 2026-12-30).
 * `loading="lazy"`: the browser fetches the map when the visitor gets near it, so it does not slow the top of the page down.
 */
export async function MapEmbed() {
  const { t } = await getI18n();
  return (
    <div className="relative h-full min-h-80 overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-line">
      <iframe
        src={site.mapEmbedUrl}
        title={t("Phone Repairs op Google Maps", "Phone Repairs on Google Maps")}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="absolute inset-0 size-full border-0"
      />
      {/* Above Google's own satellite button and logo, which must stay visible; the map stays draggable beside the buttons. At min-h-80 the pin stays clear of them on phones. */}
      <RouteButtons className="pointer-events-none absolute inset-x-3 bottom-16 *:pointer-events-auto" />
    </div>
  );
}
