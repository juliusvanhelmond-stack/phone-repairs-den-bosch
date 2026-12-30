import { Link } from "@/components/i18n/link";
import { KiyohCompact } from "@/components/contact/kiyoh";
import { OpeningClock, OpeningToday } from "@/components/contact/opening-hours";
import { GoogleBadge } from "@/components/contact/reviews-link";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { getI18n } from "@/lib/i18n-server";
import { ThemeToggle } from "@/components/theme/theme-toggle";

/**
 * Bar above the header on every page (client requirements): opening hours "op afspraak",
 * the Google review badge top right and, on mobile, the Kiyoh score top left. It scrolls
 * away with the page; the header below it stays sticky.
 */
export async function TopBar() {
  const { t } = await getI18n();
  return (
    <div role="region" aria-label={t("Openingstijden, taal en reviews", "Opening hours, language and reviews")} className="tone-dark relative isolate overflow-hidden text-sm">
      <div className="container-page relative z-10 flex min-h-14 items-center justify-between gap-2 py-2 max-[415px]:gap-1.5 sm:gap-3">
        <KiyohCompact className="md:hidden" />
        <Link href="/contact#openingstijden" className="hidden items-center gap-2 text-ink md:inline-flex">
          <OpeningClock className="size-4" />
          <OpeningToday />
        </Link>
        <div className="flex items-center gap-2 max-[415px]:gap-1.5 sm:gap-3">
          {/* Language left of the theme switch (client request, 2026-10-19); without the globe on small screens. */}
          <LanguageSwitch />
          <ThemeToggle />
          <GoogleBadge />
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
