import { TopBarSnow } from "@/components/layout/top-bar-snow";
import { Link } from "@/components/i18n/link";
import { GoogleMark } from "@/components/contact/google-mark";
import { KiyohCompact } from "@/components/contact/kiyoh";
import { OpeningClock, OpeningToday } from "@/components/contact/opening-hours";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { TrustindexBadge } from "@/components/contact/trustindex-badge";
import { getI18n } from "@/lib/i18n-server";
import { site } from "@/lib/site";

/**
 * Bar above the header on every page (client requirements): opening hours "op afspraak",
 * the Google review badge top right and, on mobile, the Kiyoh score top left. It scrolls
 * away with the page; the header below it stays sticky.
 */
export async function TopBar() {
  const { t } = await getI18n();
  return (
    <div className="tone-dark relative isolate overflow-hidden text-sm">
      <TopBarSnow />
      <div className="container-page relative z-10 flex min-h-14 items-center justify-between gap-2 py-2 sm:gap-3">
        <KiyohCompact className="md:hidden" />
        <Link
          href="/contact#openingstijden"
          className="hidden items-center gap-2 text-ink md:inline-flex"
          aria-label={t("Openingstijden bekijken", "View opening hours")}
        >
          <OpeningClock className="size-4" />
          <OpeningToday />
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language left of the theme switch (client request, 2026-10-19); without the globe on small screens. */}
          <LanguageSwitch />
          <ThemeToggle />
          {site.reviews?.trustindexId && (
            // Fixed box: the widget loads later and must not push the header down (layout shift).
            // Dark like the Kiyoh badge, content centred (client request, 2026-10-16). The widget's own styles cannot be
            // overridden from here, so its text is forced to white (an inverting filter failed the Lighthouse contrast check: it
            // measures the unfiltered dark text on the dark bar) and the bottom margin it adds is offset.
            // The widget's own Google wordmark does not show on iPhones (client report 2026-10-21), so it is hidden
            // and the Google "G" is drawn here instead.
            <div className="relative flex h-14 w-28 shrink-0 sm:w-32 items-center justify-center overflow-hidden rounded-2xl [background:linear-gradient(rgb(255_255_255/0.1),rgb(255_255_255/0.1)),var(--color-night)] ring-1 ring-white/15">
              <GoogleMark className="absolute top-[5px] left-1/2 size-3.5 -translate-x-1/2" />
              <TrustindexBadge
                widgetId={site.reviews.trustindexId}
                className="flex translate-y-[13px] items-center justify-center [zoom:0.64] [&_.ti-large-logo]:!hidden [&_.ti-widget]:!m-0 [&_.ti-rating-text]:!text-white [&_.ti-rating-text_*]:!text-white [&_.nowrap]:!text-white [&_.ti-text]:!text-white"
              />
            </div>
          )}
        </div>
      </div>
      <Link
        href="/contact#openingstijden"
        className="relative z-10 flex items-center justify-center gap-2 border-t border-line px-4 py-2 text-[0.8125rem] text-ink md:hidden"
      >
        <OpeningClock className="size-3.5" />
        <OpeningToday />
      </Link>
    </div>
  );
}
