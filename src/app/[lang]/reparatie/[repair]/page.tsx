import type { Metadata } from "next";
import { Link } from "@/components/i18n/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowRight, Check } from "lucide-react";
import { BrandLabel, brandTile } from "@/components/devices/brand-logo";
import { BRAND_MARKS } from "@/components/devices/brand-marks";
import { Faq } from "@/components/home/faq";
import { FinalCta } from "@/components/home/final-cta";
import { HowItWorks } from "@/components/home/how-it-works";
import { PageIntro } from "@/components/layout/page-intro";
import { ContentIcon } from "@/components/repairs/icon";
import { ContactActions } from "@/components/contact/contact-actions";
import { CustomerReviews } from "@/components/contact/kiyoh-reviews";
import { WhatsAppCard } from "@/components/contact/whatsapp-card";
import { PriceTable } from "@/components/repairs/price-table";
import { JsonLd } from "@/components/ui/json-ld";
import { blogPath, brandEntries, brands, devicePath, devicesForBrand, faqs, getRepair, localizeBlog, localizeFaq, localizeRepair, priceRows, repairPath, repairs } from "@/lib/catalog";
import { WATER_PAGE } from "@/lib/moved-paths";
import { postsAbout } from "@/lib/blog-repairs";
import { exampleModel, popularPrices } from "@/lib/price-lines";
import { localizePath } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";
import { pageMetadata, serviceJsonLd } from "@/lib/seo";
import { whatsappMessage } from "@/lib/site";
import { cn } from "@/lib/utils";

// All valid params are prerendered; unknown params must return a real 404,
// so `notFound()` runs outside Suspense and navigation waits for the static page.
export const instant = false;

export function generateStaticParams() {
  // Water damage has its own page (MOVED).
  return repairs.filter((r) => repairPath(r.slug) !== WATER_PAGE).map((r) => ({ repair: r.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/reparatie/[repair]">): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const found = getRepair((await params).repair);
  if (!found) return {};
  const repair = localizeRepair(found, locale);
  return pageMetadata({
    title: (locale === "nl" && repair.seo?.title) || `${repair.name} in Den Bosch`,
    description:
      (locale === "nl" && repair.seo?.description) ||
      t(
        `${repair.summary} ${repair.name} bij Phone Repairs in Den Bosch, op afspraak.`,
        `${repair.summary} ${repair.name} at Phone Repairs in Den Bosch, by appointment.`,
      ),
    path: repairPath(repair.slug),
    locale,
  });
}

export default async function RepairPage({ params }: PageProps<"/[lang]/reparatie/[repair]">) {
  const { locale, t } = await getI18n();
  const found = getRepair((await params).repair);
  if (!found) notFound();
  const repair = localizeRepair(found, locale);

  // Apple as iPhone/iPad/MacBook, like every other brand list (client request, 2026-10-13).
  const relevantBrands = brandEntries()
    .filter((e) =>
      e.categoryId
        ? repair.categories.includes(e.categoryId)
        : brands.find((b) => b.id === e.brandId)?.categories.some((c) => repair.categories.includes(c)),
    )
    // Only brands with this repair on a price list: no battery or charging port for iPad, Lenovo and Microsoft (client request 2026-12-30).
    .filter((e) => !["batterij-vervangen", "oplaadpoort-repareren"].includes(repair.id) || devicesForBrand(e.brandId, e.categoryId).some((d) => priceRows(d.id, repair.id).length));
  // "Vanaf" prices per popular model, straight from the price lists.
  const priced = popularPrices(repair.id, locale);
  const models = priced.length >= 3 ? priced : [];
  const example = models.find((m) => m.device === exampleModel(models.map((x) => x.device)));
  const samsung = models.find((m) => m.device.brandId === "samsung");
  const quick = repair.categories.includes("smartphone");
  const posts = postsAbout(repair.id).map((post) => localizeBlog(post, locale));
  const scopedFaqs = faqs.filter((f) => f.repairIds.includes(repair.id));
  const faqItems = [...scopedFaqs, ...faqs.filter((f) => f.repairIds.length === 0)]
    .slice(0, 6)
    .map((f) => localizeFaq(f, locale));

  return (
    <>
      <PageIntro
        crumbs={[
          { name: t("Reparaties", "Repairs"), href: "/reparaties" },
          { name: repair.name, href: repairPath(repair.slug) },
        ]}
        title={repair.name}
        intro={
          <>
            {repair.summary}
            {example && samsung && (
              <span className="mt-3 block">
                {t(
                  `${repair.name} bij Phone Repairs in Den Bosch kost bijvoorbeeld ${example.line.price} voor een ${example.device.name} en ${samsung.line.price} voor een ${samsung.device.name}, inclusief montage en 21% btw.`,
                  `${repair.name} at Phone Repairs in Den Bosch costs, for example, ${example.line.price} for an ${example.device.name} and ${samsung.line.price} for a ${samsung.device.name}, including fitting and 21% VAT.`,
                )}
              </span>
            )}
          </>
        }
        aside={models.length > 0 ? (
          <PriceTable
            title={t(`${repair.name}: prijs per model`, `${repair.name}: price per model`)}
            rows={models.map(({ device, line }) => ({
              key: device.id,
              name: device.name,
              note: line.duration,
              price: line.price,
              href: `${devicePath(device)}#prijs-${repair.id}`,
            }))}
            footer={
              <Link href="/#toestel-zoeken" className="inline-flex items-center gap-1.5 font-medium text-accent-strong hover:text-accent">
                {t("Ander model? Zoek je toestel", "Another model? Find your device")}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            }
          />
        ) : (
          <div className="relative grid aspect-[4/3] max-lg:hidden place-items-center overflow-hidden rounded-[var(--radius-panel)] bg-night">
            <span className="relative grid size-28 place-items-center rounded-[var(--radius-card)] bg-white/10 text-white ring-1 ring-white/20 backdrop-blur">
              <ContentIcon name={repair.icon} className="size-12" />
            </span>
          </div>
        )}
      >
        <ContactActions message={whatsappMessage({ repair: repair.name, locale })} />
      </PageIntro>

      <section className="py-10 lg:py-14">
        <div className="container-page grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20">
          <div className="space-y-5 text-base leading-relaxed text-pretty text-ink-soft">
            {repair.description.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {repair.advice.length > 0 && (
              <div className="flex gap-3 rounded-2xl bg-warning-soft p-5 text-base text-warning ring-1 ring-amber-200">
                <AlertTriangle className="mt-1 size-5 shrink-0" aria-hidden />
                <div>
                  <p className="font-medium">{t("Belangrijk", "Important")}</p>
                  <ul className="mt-1 space-y-1">
                    {repair.advice.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            {repair.details.map((d) => (
              <div key={d.heading} className="pt-4">
                <h2 className="text-title font-semibold text-ink">{d.heading}</h2>
                {d.body.map((p) => (
                  <p key={p} className="mt-4">
                    {p}
                  </p>
                ))}
                {d.bullets.length > 0 && (
                  <ul className="mt-4 space-y-2.5">
                    {d.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-3">
                        <Check className="mt-1.5 size-4 shrink-0 text-accent-strong" aria-hidden />
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
          <div className="space-y-4">
            <div className="rounded-[var(--radius-card)] bg-mist p-7 ring-1 ring-line">
              <h2 className="font-semibold text-ink">{t("Kies je merk", "Choose your brand")}</h2>
              <ul className="mt-4 grid grid-cols-2 gap-2 sm:max-lg:grid-cols-4">
                {relevantBrands.map((b) => (
                  <li key={b.key}>
                    <Link
                      href={b.href}
                      className={cn(brandTile, "h-12 text-sm font-medium xl:font-semibold")}
                    >
                      <BrandLabel brandId={b.brandId} name={b.label} mark={BRAND_MARKS[b.brandId]} />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/#toestel-zoeken"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-accent-strong hover:text-accent"
              >
                {t("Of gebruik de toestelzoeker", "Or use the device finder")}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            {/* Brands first, WhatsApp below (client request, 2026-10-16). */}
            <WhatsAppCard message={whatsappMessage({ repair: repair.name, locale })} />
          </div>
        </div>
      </section>

      <HowItWorks
        lastStep={
          // Only MacBooks have a keyboard to replace: 2 hours, not 30 minutes.
          quick ? undefined : t("Ik repareer je toestel. Een reparatie aan een MacBook duurt meestal 2 uur.", "I repair your device. A MacBook repair usually takes 2 hours.")
        }
      />
      <Faq items={faqItems} />
      {posts.length > 0 && (
        <section className="border-t border-line py-10 lg:py-14">
          <div className="container-page">
            <h2 className="text-title font-semibold text-ink">{t("Lees ook", "Read more")}</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {posts.map((post) => (
                <li key={post.id}>
                  <Link href={blogPath(post.slug)} className="group block h-full rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line transition-shadow hover:shadow-[var(--shadow-lift)]">
                    <span className="text-base font-semibold tracking-tight text-ink group-hover:text-accent-strong">{post.title}</span>
                    <span className="mt-2 block leading-relaxed text-ink-soft">{post.excerpt}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <CustomerReviews />
      <div className="pt-10 lg:pt-14">
        <FinalCta message={whatsappMessage({ repair: repair.name, locale })} quick={quick} />
      </div>
      <JsonLd data={serviceJsonLd({ name: repair.name, path: localizePath(repairPath(repair.slug), locale), offers: [] })} />
    </>
  );
}
