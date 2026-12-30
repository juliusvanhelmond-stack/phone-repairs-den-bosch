import { Phone } from "lucide-react";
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
      {/* Solid, and on the page margins of container-page: no page text through or beside it (client request 2026-12-30). */}
      <nav
        aria-label={t("Snel contact", "Quick contact")}
        className="hide-while-typing fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-line bg-surface px-4 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:px-6 md:hidden"
      >
        {/* Squircle buttons (client request 2026-12-15). */}
        {/* Bellen left, WhatsApp right (client request 2026-12-16). Green outline and moving icons as in the header, instead of the old pulse (client choice 2026-12-30). */}
        <a
          href={site.phone.href}
          className={`inline-flex h-12 items-center justify-center gap-2 rounded-2xl font-semibold text-ink ring-[1.5px] ring-accent-strong ring-inset ${wa ? "" : "col-span-2"}`}
        >
          <Phone className="phone-ring size-5 text-accent-strong" aria-hidden />
          {t("Bellen", "Call")}
        </a>
        {wa && (
          <a
            href={wa}
            data-whatsapp-open
            target="_blank"
            rel="noopener noreferrer"
            className="relative inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-accent font-semibold whitespace-nowrap text-white max-[22rem]:text-sm shadow-sm active:bg-accent-strong"
          >
            {/* WhatsApp logo here; Martijn's face only shows once the window opens (client request 2026-12-16). */}
            <WhatsAppLogo className="wa-hop size-6" />
            {t("WhatsApp ons", "WhatsApp us")}
            {/* Green during opening hours, red outside them; badge on the top-right corner of the button, like an iPhone notification badge (client request 2026-12-16). */}
            <OpeningDot className="top-0 right-0" />
          </a>
        )}
      </nav>
    </>
  );
}
