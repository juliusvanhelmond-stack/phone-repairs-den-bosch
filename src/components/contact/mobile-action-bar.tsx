import { Phone } from "lucide-react";
import { ChristmasHat } from "@/components/seasonal/christmas-hat";
import { OpeningDot } from "@/components/contact/martijn-avatar";
import { WhatsAppLogo } from "@/components/contact/whatsapp-logo";
import { getI18n } from "@/lib/i18n-server";
import { site, whatsappHref, whatsappMessage } from "@/lib/site";

/**
 * WhatsApp and call buttons pinned to the bottom of the screen on mobile (client requirement:
 * they stay visible while scrolling). The spacer keeps the footer from hiding behind them.
 */
export async function MobileActionBar() {
  const { locale, t } = await getI18n();
  const wa = whatsappHref(locale === "en" ? whatsappMessage({ locale }) : undefined);
  return (
    <>
      <div aria-hidden className="h-[calc(4.5rem+env(safe-area-inset-bottom))] backdrop-blur md:hidden" />
      <nav
        aria-label={t("Snel contact", "Quick contact")}
        className="hide-while-typing fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-line bg-surface/95 px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] md:hidden"
      >
        {/* Squircle buttons (client request 2026-12-15); the shadow keeps the polyfill from clipping the red badge in Safari. */}
        {/* Bellen left, WhatsApp right (client request 2026-12-16). */}
        <a
          href={site.phone.href}
          className={`inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-line-strong font-semibold text-ink ${wa ? "" : "col-span-2"}`}
        >
          <Phone className="size-5" aria-hidden />
          {t("Bellen", "Call")}
        </a>
        {wa && (
          <a
            href={wa}
            data-whatsapp-open
            target="_blank"
            rel="noopener noreferrer"
            className="wa-nudge relative inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-accent font-semibold text-white shadow-sm [--corner-shape:squircle] active:bg-accent-strong"
          >
            {/* WhatsApp logo here; Martijn's face only shows once the window opens (client request 2026-12-16). */}
            <ChristmasHat className="-top-4 -left-2 h-8 w-auto -scale-x-100 rotate-[-62deg]" />
            <WhatsAppLogo className="size-6" />
            WhatsApp
            {/* Green during opening hours, red outside them; badge on the top-right corner of the button, like an iPhone notification badge (client request 2026-12-16). */}
            <OpeningDot className="top-0 right-0" />
          </a>
        )}
      </nav>
    </>
  );
}
