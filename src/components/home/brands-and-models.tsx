import { Link } from "@/components/i18n/link";
import { BrandMark } from "@/components/devices/brand-mark";
import { brandEntries } from "@/lib/catalog";
import { getI18n } from "@/lib/i18n-server";

export async function PopularBrands() {
  const { t } = await getI18n();
  const entries = brandEntries();
  // "Overige merken" fills what is left of its row (3 columns on phones and tablets, 7 on desktop).
  const rest = { "--rest": 3 - (entries.length % 3), "--rest-lg": 7 - (entries.length % 7) } as React.CSSProperties;
  return (
    <section className="tone-grey py-10 max-sm:py-6 lg:pt-0 lg:pb-6">
      <div className="container-page flex flex-col gap-8 max-sm:gap-4">
        {/* Desktop: the part of the band that shows on the first screen, between the Kiyoh and chat badges (client request 2026-12-21). */}
        <p className="hidden text-center text-[clamp(1.25rem,4vw-22px,2.4rem)] leading-none font-semibold whitespace-nowrap text-white lg:flex lg:h-28 lg:items-center lg:justify-center">
          {t("Eerlijk advies en vakkundige reparatie", "Honest advice and expert repair")}
        </p>
        <p className="max-w-md text-base leading-relaxed text-muted">
          {t(
            "Reparaties voor alle gangbare merken. Kies je merk voor een overzicht van modellen.",
            "Repairs for all common brands. Choose your brand for an overview of models.",
          )}
        </p>
        {/* Phones: three smaller buttons per row, less room (client request 2026-12-09); desktop unchanged. */}
        <ul className="grid grid-cols-3 gap-1.5 sm:gap-2 lg:grid-cols-7 lg:gap-3">
          {entries.map((b) => (
            <li key={b.key}>
              <Link
                href={b.href}
                className="group flex h-12 items-center justify-center gap-2.5 rounded-full bg-surface px-5 text-base max-sm:h-11 max-sm:gap-1.5 max-sm:px-2 max-sm:text-sm lg:h-11 lg:px-3 font-semibold tracking-tight text-ink-soft shadow-[var(--shadow-soft)] ring-1 ring-line transition-colors hover:bg-accent hover:text-white hover:ring-accent"
              >
                <BrandMark brandId={b.brandId} className="size-[1.125rem] max-sm:size-3.5" />
                {b.label}
              </Link>
            </li>
          ))}
          {/* Brands without own pages: the page about rare and lesser-known brands (client request, 2026-10-16). */}
          <li className="col-span-(--rest) lg:col-span-(--rest-lg)" style={rest}>
            <Link
              href="/bijzondere-merken-reparatie"
              className="flex h-12 items-center justify-center rounded-full bg-surface px-5 text-base whitespace-nowrap max-sm:h-11 max-sm:px-1 max-sm:text-sm lg:h-11 lg:px-3 font-semibold tracking-tight text-ink-soft shadow-[var(--shadow-soft)] ring-1 ring-line transition-colors hover:bg-accent hover:text-white hover:ring-accent"
            >
              {t("Overige merken", "Other brands")}
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
