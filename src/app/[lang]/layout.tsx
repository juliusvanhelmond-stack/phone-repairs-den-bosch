import type { Metadata, Viewport } from "next";
import { Open_Sans } from "next/font/google";
import localFont from "next/font/local";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { KiyohFloat } from "@/components/contact/kiyoh";
import { MobileActionBar } from "@/components/contact/mobile-action-bar";
import { LiquidGlassFilter } from "@/components/theme/liquid-glass-filter";
import { BackToTop } from "@/components/layout/back-to-top";
import { ScrollToTop } from "@/components/layout/scroll-to-top";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { ThemeScript } from "@/components/theme/theme-script";
import { TopBar } from "@/components/layout/top-bar";
import { WhatsAppWidget } from "@/components/contact/whatsapp-widget";
import { LocaleProvider } from "@/components/i18n/locale-provider";
import { JsonLd } from "@/components/ui/json-ld";
import { locales, translator } from "@/lib/i18n";
import { landingPages } from "@/lib/catalog";
import { getLocale } from "@/lib/i18n-server";
import { localBusinessJsonLd, TITLE_SUFFIX, websiteJsonLd } from "@/lib/seo";
import { allowIndexing, site } from "@/lib/site";
import "../globals.css";

// House typeface of Phone Repairs.
const openSans = Open_Sans({ subsets: ["latin"], variable: "--font-open-sans", display: "swap" });
// Only the euro sign, small and raised in every price and sentence (Martijn, 2026-12-30); made by scripts/fonts/euro.py.
const euroSign = localFont({
  src: "../../assets/fonts/euro.woff2",
  variable: "--font-euro",
  weight: "300 800",
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+20AC" }],
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = translator(await getLocale());
  return {
    metadataBase: new URL(site.url),
    title: {
      default: t(
        "Phone Repairs Den Bosch · Telefoon, tablet en MacBook reparatie",
        "Phone Repairs Den Bosch · Phone, tablet and MacBook repair",
      ),
      template: `%s${TITLE_SUFFIX}`,
    },
    description: t(
      "Van een gebroken scherm tot een versleten batterij. Bij Phone Repairs in Den Bosch wordt je toestel op afspraak gerepareerd, meestal binnen 30 minuten terwijl je meekijkt.",
      "From a cracked screen to a worn-out battery. At Phone Repairs in Den Bosch your device is repaired by appointment, usually within 30 minutes while you watch.",
    ),
    applicationName: site.name,
    robots: allowIndexing ? { index: true, follow: true } : { index: false, follow: false, nocache: true },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#106f31",
};

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const locale = await getLocale();
  const t = translator(locale);
  return (
    // data-theme is set by ThemeScript before hydration, hence suppressHydrationWarning.
    <html lang={locale} className={`${openSans.variable} ${euroSign.variable} antialiased`} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-dvh flex-col">
        <LocaleProvider locale={locale} areaPaths={landingPages.filter((p) => p.kind === "area").map((p) => p.path)}>
          <a
            href="#inhoud"
            className="sr-only z-[60] rounded-full bg-night px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            {t("Naar de inhoud", "Skip to content")}
          </a>
          <AnnouncementBar />
          <TopBar />
          <SiteHeader />
          <main id="inhoud" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <MobileActionBar />
          <KiyohFloat />
          <BackToTop />
          <ScrollToTop />
          <WhatsAppWidget />
          <LiquidGlassFilter />
          <JsonLd data={localBusinessJsonLd()} />
          <JsonLd data={websiteJsonLd()} />
        </LocaleProvider>
      </body>
    </html>
  );
}
