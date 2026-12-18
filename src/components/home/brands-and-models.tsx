import { Link } from "@/components/i18n/link";
import { ArrowRight } from "lucide-react";
import { DeviceCard } from "@/components/devices/device-card";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { BrandLogo } from "@/components/devices/brand-logo";
import { BrandMark } from "@/components/devices/brand-mark";
import { brandEntries, getDevice, popularDevices } from "@/lib/catalog";
import { getI18n } from "@/lib/i18n-server";

/** Wordmark heights (px) tuned so every logo has the same optical size: bold capitals are tall, lowercase/wide marks need more. */
const LOGO_HEIGHT: Record<string, number> = { google: 22, oppo: 16, vivo: 16, realme: 16, asus: 13, samsung: 13, sony: 13, honor: 13, poco: 15, nokia: 14 };

/** Icon-and-name buttons that looked small next to the wordmarks (client request 2026-12-18). */
const BIGGER = new Set(["xiaomi", "oneplus", "huawei"]);

export async function PopularBrands() {
  const { t } = await getI18n();
  return (
    <section className="tone-grey py-10 max-sm:py-6 lg:py-6">
      <div className="container-page flex flex-col gap-8 max-sm:gap-4 lg:gap-4">
        <p className="max-w-xs lg:max-w-none text-sm leading-relaxed text-muted">
          {t(
            "Reparaties voor alle gangbare merken. Kies je merk voor een overzicht van modellen.",
            "Repairs for all common brands. Choose your brand for an overview of models.",
          )}
        </p>
        {/* Phones: three smaller buttons per row, less room (client request 2026-12-09); desktop unchanged. */}
        <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 sm:gap-2 lg:flex lg:flex-wrap lg:justify-start">
          {brandEntries().map((b) => (
            <li key={b.key}>
              <Link
                href={b.href}
                className="group flex h-12 items-center justify-center gap-2.5 rounded-full bg-surface px-5 text-[1.0625rem] max-sm:h-10 max-sm:gap-1.5 max-sm:px-2 max-sm:text-sm lg:h-10 lg:px-4 lg:text-base font-semibold tracking-tight text-ink-soft shadow-[var(--shadow-soft)] ring-1 ring-line transition-colors hover:bg-accent hover:text-white hover:ring-accent"
              >
                <BrandLogo brandId={b.brandId} name={b.label} height={LOGO_HEIGHT[b.brandId] ?? 14}>
                  <BrandMark brandId={b.brandId} className={BIGGER.has(b.brandId) ? "size-[1.375rem] max-sm:size-[1.0625rem]" : "size-[1.125rem] max-sm:size-3.5"} />
                  {BIGGER.has(b.brandId) ? <span className="text-[1.1875rem] max-sm:text-base">{b.label}</span> : b.label}
                </BrandLogo>
              </Link>
            </li>
          ))}
          {/* Brands without own pages: the page about rare and lesser-known brands (client request, 2026-10-16). */}
          <li className="max-sm:col-span-2">
            <Link
              href="/bijzondere-merken-reparatie"
              className="flex h-12 items-center justify-center rounded-full bg-surface px-5 text-[1.0625rem] max-sm:h-10 max-sm:px-2 max-sm:text-sm lg:h-10 lg:px-4 lg:text-base font-semibold tracking-tight text-ink-soft shadow-[var(--shadow-soft)] ring-1 ring-line transition-colors hover:bg-accent hover:text-white hover:ring-accent"
            >
              {t("Overige merken", "Other brands")}
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}

export async function PopularModels() {
  const { t } = await getI18n();
  // Two per brand: iPhone, Samsung, OPPO and Pixel (client request, 2026-10-21). OPPO has no "popular" flags in
  // the export and its menu is not in release order, so its newest Find X models are named here.
  const picks: Record<string, string[]> = { oppo: ["oppo-find-x9-pro", "oppo-find-x9"] };
  const items = ["apple", "samsung", "oppo", "google"].flatMap((brand) =>
    (picks[brand]
      ? picks[brand].flatMap((slug) => getDevice(brand, slug) ?? [])
      : popularDevices.filter((d) => d.brandId === brand)
    ).slice(0, 2),
  );
  return (
    <section className="bg-mist py-10 lg:py-14">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <SectionHeading
              eyebrow={t("Populaire modellen", "Popular models")}
              title={t("Veelgevraagde reparaties", "Frequently requested repairs")}
              intro={t("Bekijk direct welke reparaties mogelijk zijn voor jouw model.", "See straight away which repairs are possible for your model.")}
            />
          </Reveal>
          <Link
            href="/reparaties"
            className="inline-flex shrink-0 items-center gap-1.5 text-[0.9375rem] font-medium text-accent-strong hover:text-accent"
          >
            {t("Alle toestellen", "All devices")}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {items.map((d, i) => (
            <li key={d.id}>
              <Reveal delay={i * 0.04} className="h-full">
                <DeviceCard device={d} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
