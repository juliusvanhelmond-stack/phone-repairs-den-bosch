import type { Metadata } from "next";
import { CompactDeviceSearch } from "@/components/devices/compact-device-search";
import { ModelTiles } from "@/components/devices/model-tiles";
import { ContactActions } from "@/components/contact/contact-actions";
import { KiyohReviews } from "@/components/contact/kiyoh-reviews";
import { Faq } from "@/components/home/faq";
import { FinalCta } from "@/components/home/final-cta";
import { PageIntro } from "@/components/layout/page-intro";
import { PriceTable } from "@/components/repairs/price-table";
import { JsonLd } from "@/components/ui/json-ld";
import { brandLabel, devicesForBrand, linePath, localizeRepair, repairPath, repairs } from "@/lib/catalog";
import { localizePath } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";
import { brandFromPrice, brandPriceSentence, brandQuestions, euro } from "@/lib/price-lines";
import { pageMetadata, serviceJsonLd } from "@/lib/seo";
import { site, whatsappMessage } from "@/lib/site";

type Line = "smartphone" | "tablet" | "laptop";

export async function appleLineMetadata(categoryId: Line): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const name = brandLabel("apple", categoryId);
  const from = brandFromPrice(devicesForBrand("apple", categoryId), categoryId === "laptop" ? "batterij-vervangen" : "scherm-vervangen");
  const price = from && (categoryId === "laptop" ? t(`Batterij vanaf ${euro(from, locale)}`, `Battery from ${euro(from, locale)}`) : t(`Scherm vanaf ${euro(from, locale)}`, `Screen from ${euro(from, locale)}`));
  return pageMetadata({
    title: t(`${name} reparatie Den Bosch`, `${name} repair Den Bosch`),
    description: t(
      `${name} laten repareren in Den Bosch? Bekijk de prijs per model, inclusief montage en btw.${price ? ` ${price}.` : ""} Op afspraak, ${categoryId === "smartphone" ? "meestal binnen 30 minuten klaar" : "meestal in 2 uur klaar"}.`,
      `Have your ${name} repaired in Den Bosch. See the price per model, including fitting and VAT.${price ? ` ${price}.` : ""} By appointment, ${categoryId === "smartphone" ? "usually done within 30 minutes" : "usually done in 2 hours"}.`,
    ),
    path: linePath("apple", categoryId),
    locale,
  });
}

/** iPhone, iPad and MacBook each have their own page on the original address (client's choice 2026-12-29). */
export async function AppleLinePage({ categoryId }: { categoryId: Line }) {
  const { locale, t } = await getI18n();
  const name = brandLabel("apple", categoryId);
  const path = linePath("apple", categoryId);
  const devices = devicesForBrand("apple", categoryId);
  const phone = categoryId === "smartphone";
  const title = t(`${name} reparatie Den Bosch`, `${name} repair Den Bosch`);
  const message = whatsappMessage({ device: name, locale });
  const prices = repairs
    .filter((r) => r.categories.includes(categoryId) && r.id !== "overige-reparaties" && r.id !== "waterschade")
    .flatMap((r) => {
      const from = brandFromPrice(devices, r.id);
      if (from === undefined) return [];
      return [{ key: r.id, name: localizeRepair(r, locale).name, price: `${t("vanaf", "from")} ${euro(from, locale)}`, href: phone ? repairPath(r.slug) : `${path}#modellen` }];
    });
  return (
    <>
      <PageIntro
        crumbs={[
          { name: t("Reparaties", "Repairs"), href: "/reparaties" },
          { name: t(`${name} reparatie`, `${name} repair`), href: path },
        ]}
        eyebrow={t("Kies je model", "Choose your model")}
        title={title}
        intro={
          <>
            {brandPriceSentence(devices, name, locale)}{" "}
            {phone
              ? t("De meeste reparaties zijn binnen 30 minuten klaar, op afspraak en terwijl je meekijkt.", "Most repairs are done within 30 minutes, by appointment and while you watch.")
              : t("De meeste reparaties duren 2 uur, op afspraak.", "Most repairs take 2 hours, by appointment.")}{" "}
            {t("Kies hieronder je model voor alle prijzen.", "Choose your model below for all prices.")}
          </>
        }
        aside={
          <PriceTable
            title={t(`${name} reparatie: prijzen`, `${name} repair: prices`)}
            rows={prices}
            footer={t("Inclusief montage en 21% btw. De exacte prijs staat bij je model.", "Including fitting and 21% VAT. The exact price is on your model's page.")}
          />
        }
      >
        <CompactDeviceSearch
          contact={{ phoneDisplay: site.phone.display, phoneHref: site.phone.href, email: site.email, whatsappNumber: site.whatsapp?.number ?? null }}
        />
        <div className="mt-5">
          <ContactActions message={message} />
        </div>
      </PageIntro>
      <section id="modellen" className="scroll-mt-20 py-10 lg:py-14">
        <div className="container-page">
          <h2 className="text-title font-semibold text-ink">{t(`Kies je ${name}`, `Choose your ${name}`)}</h2>
          <ModelTiles devices={devices} />
        </div>
      </section>
      <Faq items={brandQuestions(devices, name, locale)} title={t(`Vragen over ${name} reparatie`, `Questions about ${name} repair`)} />
      <section className="bg-mist py-10 lg:py-14">
        <div className="container-page">
          <h2 className="mb-6 text-title font-semibold text-ink">{t("Reviews van klanten", "Customer reviews")}</h2>
          <KiyohReviews />
        </div>
      </section>
      <div className="pt-10 lg:pt-14">
        <FinalCta title={t(`Je ${name} laten repareren?`, `Have your ${name} repaired?`)} quick={phone} message={message} />
      </div>
      <JsonLd data={serviceJsonLd({ name: title, path: localizePath(path, locale), offers: [] })} />
    </>
  );
}
