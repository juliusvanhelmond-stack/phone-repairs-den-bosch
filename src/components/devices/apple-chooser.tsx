import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { CompactDeviceSearch } from "@/components/devices/compact-device-search";
import { FinalCta } from "@/components/home/final-cta";
import { Link } from "@/components/i18n/link";
import { PageIntro } from "@/components/layout/page-intro";
import { JsonLd } from "@/components/ui/json-ld";
import { brandLabel, brandPath, devicesForBrand, linePath } from "@/lib/catalog";
import { localizePath } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";
import { brandFromPrice, euro } from "@/lib/price-lines";
import { serviceJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import ipad from "@/assets/devices/ipad-cut.webp";
import iphone from "@/assets/devices/iphone-cut.webp";
import macbook from "@/assets/devices/macbook-cut.webp";

const LINES = [
  { id: "smartphone", photo: iphone, repairId: "scherm-vervangen" },
  { id: "tablet", photo: ipad, repairId: "scherm-vervangen" },
  { id: "laptop", photo: macbook, repairId: "batterij-vervangen" },
];

/** /reparaties/apple: a short choice between iPhone, iPad and MacBook, which each have their own page (2026-12-29). */
export async function AppleChooser() {
  const { locale, t } = await getI18n();
  const name = t("iPhone, iPad en MacBook", "iPhone, iPad and MacBook");
  return (
    <>
      <PageIntro
        crumbs={[
          { name: t("Reparaties", "Repairs"), href: "/reparaties" },
          { name, href: brandPath("apple") },
        ]}
        eyebrow={t("Kies je toestel", "Choose your device")}
        title={t(`${name} reparatie`, `${name} repair`)}
        className="[&_.container-page]:pb-8 lg:[&_.container-page]:pb-10"
      >
        <CompactDeviceSearch
          contact={{ phoneDisplay: site.phone.display, phoneHref: site.phone.href, email: site.email, whatsappNumber: site.whatsapp?.number ?? null }}
        />
      </PageIntro>
      <section className="py-8 lg:py-14">
        <ul className="container-page grid gap-3 sm:grid-cols-3">
          {LINES.map((l) => {
            const devices = devicesForBrand("apple", l.id);
            const from = brandFromPrice(devices, l.repairId);
            const label = brandLabel("apple", l.id);
            return (
              // The ids keep old links to /reparaties/apple#tablet working.
              <li key={l.id} id={l.id} className="scroll-mt-24">
                <Link
                  href={linePath("apple", l.id)}
                  className="group flex h-full items-center gap-4 overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ring-line transition-shadow hover:shadow-[var(--shadow-lift)] sm:flex-col sm:items-stretch sm:gap-0"
                >
                  <span className="tone-light photo-stage flex h-28 w-32 shrink-0 items-center justify-center p-3 sm:h-44 sm:w-auto">
                    <Image src={l.photo} alt="" sizes="(min-width: 640px) 20rem, 8rem" className="max-h-full w-auto object-contain" />
                  </span>
                  <span className="flex flex-1 items-center justify-between gap-3 py-4 pr-4 sm:p-5">
                    <span>
                      <span className="block text-title font-semibold text-ink">{t(`${label} reparatie`, `${label} repair`)}</span>
                      {from !== undefined && (
                        <span className="mt-1 block text-sm text-muted">
                          {l.repairId === "scherm-vervangen" ? t("Scherm vanaf", "Screen from") : t("Batterij vanaf", "Battery from")} {euro(from, locale)}
                        </span>
                      )}
                    </span>
                    <ArrowRight className="size-5 shrink-0 text-accent-strong transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      <FinalCta title={t(`Je ${name} laten repareren?`, `Have your ${name} repaired?`)} quick={false} />
      <JsonLd data={serviceJsonLd({ name: t(`${name} reparatie`, `${name} repair`), path: localizePath(brandPath("apple"), locale), offers: [] })} />
    </>
  );
}
