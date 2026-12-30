import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Link } from "@/components/i18n/link";
import { BadgeCheck, Eye, ShieldCheck, Timer } from "lucide-react";
import { DemoNote } from "@/components/devices/demo-note";
import { DevicePhoto } from "@/components/devices/device-photo";
import { DeviceCard } from "@/components/devices/device-card";
import { Faq } from "@/components/home/faq";
import { FinalCta } from "@/components/home/final-cta";
import { PageIntro } from "@/components/layout/page-intro";
import { RepairPriceList } from "@/components/repairs/repair-price-list";
import { ContactActions } from "@/components/contact/contact-actions";
import { WhatsAppCard } from "@/components/contact/whatsapp-card";
import { ReviewsLink } from "@/components/contact/reviews-link";
import { JsonLd } from "@/components/ui/json-ld";
import { checkmarks } from "@/components/ui/linked-text";
import {
  linePath,
  devicePath,
  devices,
  localizeRepair,
  generalWarranty,
  brandLabel,
  getBrand,
  getDevice,
  getPriceList,
  relatedDevices,
  repairsForDevice,
} from "@/lib/catalog";
import { PaymentFact } from "@/components/ui/payment-methods";
import { getI18n } from "@/lib/i18n-server";
import { localizePath, type Translate } from "@/lib/i18n";
import { deviceQuestions } from "@/lib/price-lines";
import { pageMetadata, serviceJsonLd } from "@/lib/seo";
import { translateLabel } from "@/lib/translate-label";
import { CompactDeviceSearch } from "@/components/devices/compact-device-search";
import { site, whatsappMessage } from "@/lib/site";
import { cn, tidy } from "@/lib/utils";

const formatDate = (iso: string, locale: "nl" | "en") =>
  new Date(iso).toLocaleDateString(locale === "nl" ? "nl-NL" : "en-GB", { day: "numeric", month: "long", year: "numeric" });

// All valid params are prerendered; unknown params must return a real 404,
// so `notFound()` runs outside Suspense and navigation waits for the static page.
export const instant = false;

export function generateStaticParams() {
  return devices.map((d) => ({ brand: d.brandId, model: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/reparaties/[brand]/[model]">): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const { brand, model } = await params;
  const device = getDevice(brand, model);
  if (!device) return {};
  const brandName = getBrand(brand)?.name ?? "";
  const fullName = device.name.startsWith(brandName) || brand === "apple" ? device.name : `${brandName} ${device.name}`;
  // Only name repairs on this model's list: no battery or charging port on iPad, Lenovo and Microsoft (client request 2026-12-30).
  const has = (id: string) => repairsForDevice(device).some((r) => r.id === id);
  return pageMetadata({
    // Very long model names drop "Den Bosch" to stay within 60 characters.
    title: (locale === "nl" && device.seo?.title) || [t(`${fullName} reparatie`, `${fullName} repair`)].map((x) => (x.length + 10 > 60 ? x : `${x} Den Bosch`))[0],
    description:
      (locale === "nl" && device.seo?.description) ||
      t(
        `${fullName} kapot? Scherm${has("batterij-vervangen") ? ", batterij" : ""} en meer repareren bij Phone Repairs Den Bosch. Op afspraak, jij kijkt mee.`,
        `${fullName} broken? Phone Repairs Den Bosch repairs screen${has("batterij-vervangen") ? ", battery" : ""}${has("oplaadpoort-repareren") ? ", charging port" : ""} and more, by appointment.${fullName.length > 40 ? "" : " See prices and book."}`,
      ),
    path: devicePath(device),
    locale,
    image: device.shareImage,
  });
}

const factsFor = (t: Translate) => [
  {
    icon: Timer,
    title: t("Meestal binnen 30 minuten", "Usually within 30 minutes"),
    body: t("De meeste reparaties zijn klaar terwijl je meekijkt. Sommige reparaties duren langer, de duur staat bij de prijs.", "Most repairs are done while you watch. Some repairs take longer, the time is shown with the price."),
  },
  {
    icon: Eye,
    title: t("Kijk gerust mee", "Feel free to watch"),
    body: t("Martijn legt graag uit wat hij doet.", "Martijn is happy to explain what he does."),
  },
  {
    icon: BadgeCheck,
    title: t("Originele servicepack-onderdelen", "Original service pack parts"),
    body: t("Gerepareerd met originele servicepack-onderdelen.", "Repaired with original service pack parts."),
  },
  {
    icon: ShieldCheck,
    title: t("Gegevens blijven staan", "Your data stays"),
    body: t("Je foto’s, apps en berichten blijven op je toestel.", "Your photos, apps and messages stay on your device."),
  },
];

export default async function DevicePage({ params }: PageProps<"/[lang]/reparaties/[brand]/[model]">) {
  const { locale, t } = await getI18n();
  const { brand: brandId, model } = await params;
  const device = getDevice(brandId, model);
  const brand = getBrand(brandId);
  if (!device || !brand) notFound();
  // MacBooks, tablets and the Nintendo Switch take longer: no "within 30 minutes" (client request 2026-12-02).
  const quick = device.categoryId === "smartphone";
  const facts = factsFor(t).filter((f) => quick || f.icon !== Timer);

  const repairs = repairsForDevice(device).map((r) => localizeRepair(r, locale));
  const related = relatedDevices(device);
  const priceList = getPriceList(device.id);
  // Each published row with an amount is an Offer, under its label in the page's language.
  const offers = (priceList?.rows ?? []).flatMap((r) => (r.amount === null ? [] : [{ name: translateLabel(r.label, locale), price: r.amount }]));
  const fullName = device.name.startsWith(brand.name) || brand.id === "apple" ? device.name : `${brand.name} ${device.name}`;
  // Three questions from this model's own price list; the general ones have their own page.
  const deviceFaqs = deviceQuestions(device, device.name, locale);
  const wide = device.art === "laptop";
  const medium = device.art.startsWith("tablet") || device.art === "phone-foldable";

  return (
    <>
      <PageIntro
        crumbs={[
          { name: t("Reparaties", "Repairs"), href: "/reparaties" },
          {
            name: brandLabel(brand.id, device.categoryId),
            href: linePath(brand.id, device.categoryId),
          },
          { name: device.name, href: devicePath(device) },
        ]}
        title={t(`${fullName} reparatie`, `${fullName} repair`)}
        intro={t(
          `Is je ${device.name} kapot? Bij Phone Repairs in Den Bosch wordt je toestel op afspraak gerepareerd. ${quick ? "De meeste reparaties zijn binnen 30 minuten klaar, terwijl je meekijkt. " : ""}Staat je toestel of defect er niet tussen? Weet je niet wat er defect is? Neem contact met me op, dan kijk ik graag met je mee.`,
          `Is your ${device.name} broken? At Phone Repairs in Den Bosch it is repaired by appointment. ${quick ? "Most repairs are done within 30 minutes while you watch. " : ""}Device or problem not listed? Not sure what's wrong? Get in touch and I'll gladly help you figure it out.`,
        )}
        aside={
          <figure className="relative flex h-44 flex-col sm:h-auto sm:aspect-[4/3.4] tone-light photo-stage overflow-hidden rounded-[var(--radius-panel)] ring-1 ring-line">
            <div className="relative flex min-h-0 flex-1 items-center justify-center p-4 sm:p-[8%]">
              <DevicePhoto
                device={device}
                priority
                sizes="(min-width: 1024px) 34rem, 90vw"
                artClassName={cn("relative h-full w-auto", wide ? "max-w-[82%]" : medium ? "max-w-[48%]" : "max-w-[34%]")}
              />
            </div>
            {/* Open Icecat licence: copyright notice on each page with the photo; full text in the footer. */}
            {device.photoCredit === "icecat" && (
              <figcaption className="absolute right-3 bottom-2 text-sm text-muted dark:text-white/60">
                {t("Productfoto: Icecat", "Product photo: Icecat")}
              </figcaption>
            )}
          </figure>
        }
      >
        <ContactActions message={whatsappMessage({ device: fullName, locale })} />
        <div className="mt-6">
          <CompactDeviceSearch
            contact={{
              phoneDisplay: site.phone.display,
              phoneHref: site.phone.href,
              email: site.email,
              whatsappNumber: site.whatsapp?.number ?? null,
            }}
          />
        </div>
      </PageIntro>

      <section className="py-10 lg:py-14">
        <div className="container-page grid gap-12 lg:grid-cols-[1.4fr_0.6fr]">
          <div>
            <h2 className="text-title font-semibold text-balance text-ink">{tidy(t(`Reparaties en prijzen ${fullName}`, `Repairs and prices ${fullName}`))}</h2>
            <p className="mt-2 text-muted">{t("Alle prijzen zijn inclusief montage en 21% btw.", "All prices include fitting and 21% VAT.")}</p>
            {locale === "en" && (
              <p className="mt-2 text-sm text-muted">Repair descriptions are translated from my Dutch price list; the prices are the same.</p>
            )}
            {priceList ? (
              <DemoNote className="mt-6">
                {t(
                  `Prijslijst overgenomen van de huidige website (pagina laatst gewijzigd op ${formatDate(priceList.updatedAt, locale)}).`,
                  `Price list taken from the current website (page last changed on ${formatDate(priceList.updatedAt, locale)}).`,
                )}
              </DemoNote>
            ) : (
              <DemoNote className="mt-6">
                {t("Voor dit model staat op de huidige website geen prijslijst.", "The current website has no price list for this model.")}
              </DemoNote>
            )}
            <div className="mt-6">
              <RepairPriceList device={device} repairs={repairs} />
            </div>
          </div>
          <aside className="space-y-4">
            <div className="rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line">
              <h2 className="font-semibold text-ink">{t("Goed om te weten", "Good to know")}</h2>
              <ul className="mt-5 space-y-5">
                {facts.map((f) => (
                  <li key={f.title} className="flex gap-3">
                    <f.icon className="mt-0.5 size-5 shrink-0 text-accent-strong" aria-hidden />
                    <span>
                      <span className="block text-base font-medium text-ink">{f.title}</span>
                      <span className="block text-base leading-relaxed text-ink-soft">{f.body}</span>
                    </span>
                  </li>
                ))}
                <PaymentFact />
              </ul>
              <ReviewsLink className="mt-6 flex w-fit text-sm" />
            </div>
            {/* Below "Goed om te weten" (client request 2026-11-03). */}
            <WhatsAppCard message={whatsappMessage({ device: fullName, locale })} />
            <div className="rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line">
              <h2 className="font-semibold text-ink">{t("Garantie", "Warranty")}</h2>
              {generalWarranty?.verified && generalWarranty.durationMonths ? (
                <>
                  <p className="mt-2 text-base leading-relaxed text-ink-soft">
                    {checkmarks(t(
                      `${generalWarranty.durationMonths} maanden garantie op de werking van het vervangen onderdeel. Voor moederbordreparaties geldt 60 dagen; bij waterschade is er geen garantie.`,
                      `${generalWarranty.durationMonths} months warranty on the working of the replaced part. Motherboard repairs have 60 days; water damage comes without a warranty.`,
                    ))}
                  </p>
                  <Link href="/garantie" className="mt-3 inline-flex text-sm font-medium text-accent-strong hover:text-accent">
                    {t("Alles over de garantie", "All about the warranty")}
                  </Link>
                </>
              ) : (
                <p className="mt-2 text-base leading-relaxed text-ink-soft">
                  {t(
                    "Vraag bij je afspraak naar de garantievoorwaarden voor jouw reparatie.",
                    "Ask about the warranty terms for your repair when you make your appointment.",
                  )}
                </p>
              )}
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line py-10 lg:py-14">
          <div className="container-page">
            <h2 className="text-title font-semibold text-ink">{t(`Andere ${device.series} modellen`, `Other ${device.series} models`)}</h2>
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {related.map((d) => (
                <li key={d.id}>
                  <DeviceCard device={d} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {deviceFaqs.length > 0 && <Faq items={deviceFaqs} title={t(`Vragen over je ${device.name}`, `Questions about your ${device.name}`)} />}
      <div className="pt-10 lg:pt-14">
        <FinalCta
          title={t(`Je ${device.name} laten repareren?`, `Have your ${device.name} repaired?`)}
          quick={quick}
          message={whatsappMessage({ device: fullName, locale })}
        />
      </div>
      <JsonLd
        data={serviceJsonLd({
          name: t(`${fullName} reparatie`, `${fullName} repair`),
          path: localizePath(devicePath(device), locale),
          offers,
          image: device.shareImage,
        })}
      />
    </>
  );
}
