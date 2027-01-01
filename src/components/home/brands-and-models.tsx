import { ArrowRight } from "lucide-react";
import { Link } from "@/components/i18n/link";
import { BrandLabel, brandTile } from "@/components/devices/brand-logo";
import { BRAND_MARKS } from "@/components/devices/brand-marks";
import { brandEntries } from "@/lib/catalog";
import { getI18n } from "@/lib/i18n-server";
import { cn } from "@/lib/utils";

export async function PopularBrands() {
  const { t } = await getI18n();
  return (
    <section className="tone-grey py-10 max-sm:py-6 lg:pt-0 lg:pb-6">
      <div className="container-page flex flex-col gap-8 max-sm:gap-4">
        {/* Desktop: the part of the band that shows on the first screen, between the Kiyoh and chat badges (client request 2026-12-21). */}
        <p className="hidden text-center text-[clamp(1.25rem,4vw-22px,2.4rem)] leading-none font-semibold whitespace-nowrap text-white lg:flex lg:h-28 lg:items-center lg:justify-center">
          {t("Eerlijk advies en vakkundige reparatie", "Honest advice and expert repair")}
        </p>
        <div className="flex items-end justify-between gap-x-6 gap-y-1 max-sm:flex-col max-sm:items-start">
          <p className="max-w-md text-base leading-relaxed text-ink-soft">
            {/* Each sentence on its own line (Martijn, 2026-12-31). */}
            <span className="block">{t("Reparaties voor alle gangbare merken.", "Repairs for all common brands.")}</span>{" "}
            <span className="block">
              {t("Kies je merk voor een overzicht van alle modellen.", "Choose your brand for an overview of all models.")}
            </span>
          </p>
          {/* Brands without own pages: the page about rare and lesser-known brands (client request 2026-10-16), same link as in the menu. */}
          <Link
            href="/bijzondere-merken-reparatie"
            className="group -my-2.5 flex items-center gap-1 py-2.5 text-sm leading-relaxed font-medium whitespace-nowrap text-ink underline-offset-4 hover:underline"
          >
            {t("Overige merken", "Other brands")}
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
        {/* Phones: three smaller buttons per row, less room (client request 2026-12-09); desktop unchanged. */}
        <ul className="grid grid-cols-3 gap-1.5 sm:gap-2 lg:grid-cols-7 lg:gap-3">
          {brandEntries().map((b) => (
            <li key={b.key}>
              <Link
                href={b.href}
                className={cn(brandTile, "h-12 text-sm font-medium sm:h-14 sm:text-base sm:font-semibold")}
              >
                <BrandLabel brandId={b.brandId} name={b.label} mark={BRAND_MARKS[b.brandId]} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
