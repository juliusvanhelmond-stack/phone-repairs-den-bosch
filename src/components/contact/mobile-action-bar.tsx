import { Phone } from "lucide-react";
import { OpeningDot } from "@/components/contact/martijn-avatar";
import { WhatsAppLogo } from "@/components/contact/whatsapp-logo";
import { getI18n } from "@/lib/i18n-server";
import { site, whatsappHref, whatsappMessage } from "@/lib/site";

/** Displacement map for the refraction: neutral grey in the middle, the edges pull the backdrop inward like a lens. */
const LENS_MAP = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><defs><linearGradient id='l'><stop offset='0' stop-color='rgb(225,128,128)'/><stop offset='1' stop-color='rgb(128,128,128)'/></linearGradient><linearGradient id='r'><stop offset='0' stop-color='rgb(128,128,128)'/><stop offset='1' stop-color='rgb(31,128,128)'/></linearGradient><linearGradient id='t' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='rgb(128,225,128)'/><stop offset='1' stop-color='rgb(128,128,128)'/></linearGradient><linearGradient id='b' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='rgb(128,128,128)'/><stop offset='1' stop-color='rgb(128,31,128)'/></linearGradient></defs><rect width='100' height='100' fill='rgb(128,128,128)'/><rect width='14' height='100' fill='url(#l)'/><rect x='86' width='14' height='100' fill='url(#r)'/><rect width='100' height='30' fill='url(#t)' opacity='.8'/><rect y='70' width='100' height='30' fill='url(#b)' opacity='.8'/></svg>";

/**
 * WhatsApp and call buttons pinned to the bottom of the screen on mobile (client requirement:
 * they stay visible while scrolling). The spacer keeps the footer from hiding behind them.
 */
export async function MobileActionBar() {
  const { locale, t } = await getI18n();
  const wa = whatsappHref(locale === "en" ? whatsappMessage({ locale }) : undefined);
  return (
    <>
      <div aria-hidden className="h-[calc(4.5rem+env(safe-area-inset-bottom))] md:hidden" />
      {/* Chromium-only refraction for .liquid-glass (client request 2026-12-18); other browsers ignore the url() filter. */}
      <svg aria-hidden width="0" height="0" className="absolute">
        <filter id="liquid-glass" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feImage href={`data:image/svg+xml,${encodeURIComponent(LENS_MAP)}`} preserveAspectRatio="none" result="m" />
          <feDisplacementMap in="SourceGraphic" in2="m" scale="28" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <nav
        aria-label={t("Snel contact", "Quick contact")}
        className="hide-while-typing fixed inset-x-0 bottom-0 z-40 liquid-glass grid grid-cols-2 gap-2 px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] md:hidden"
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
