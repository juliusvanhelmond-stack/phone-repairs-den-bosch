import type { Metadata } from "next";
import { Link } from "@/components/i18n/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowRight, Check } from "lucide-react";
import { DeviceCard } from "@/components/devices/device-card";
import { Faq } from "@/components/home/faq";
import { FinalCta } from "@/components/home/final-cta";
import { HowItWorks } from "@/components/home/how-it-works";
import { PageIntro } from "@/components/layout/page-intro";
import { Outcomes } from "@/components/repairs/outcomes";
import { ContentIcon } from "@/components/repairs/icon";
import { ContactActions } from "@/components/contact/contact-actions";
import { WhatsAppCard } from "@/components/contact/whatsapp-card";
import { JsonLd } from "@/components/ui/json-ld";
import { brandEntries, brands, faqs, getLandingPage, getRepair, localizeFaq, localizeLanding, localizeRepair, popularDevices, repairPath, repairs } from "@/lib/catalog";
import { localizePath } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";
import { pageMetadata, serviceJsonLd } from "@/lib/seo";
import { whatsappMessage } from "@/lib/site";

// All valid params are prerendered; unknown params must return a real 404,
// so `notFound()` runs outside Suspense and navigation waits for the static page.
export const instant = false;

export function generateStaticParams() {
  return repairs.map((r) => ({ repair: r.slug }));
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
  // Water damage: the cleaning prices come from the CMS info page, so the shop edits them in one place.
  const water = repair.id === "waterschade";
  const infoPage = water ? getLandingPage("/waterschade-reparatie-phone-repairs") : undefined;
  const prices = infoPage ? localizeLanding(infoPage, locale).sections.flatMap((s) => s.prices ?? []) : [];

  // Apple as iPhone/iPad/MacBook, like every other brand list (client request, 2026-10-13).
  const relevantBrands = brandEntries().filter((e) =>
    e.categoryId
      ? repair.categories.includes(e.categoryId)
      : brands.find((b) => b.id === e.brandId)?.categories.some((c) => repair.categories.includes(c)),
  );
  const examples = popularDevices.filter((d) => repair.categories.includes(d.categoryId)).slice(0, 4);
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
        eyebrow={t("Reparatie", "Repair")}
        title={repair.name}
        intro={repair.summary}
        aside={
          <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[var(--radius-panel)] bg-night">
            <div className="absolute size-64 rounded-full bg-accent/40 blur-[90px]" aria-hidden />
            <span className="relative grid size-28 place-items-center rounded-[2rem] bg-white/10 text-white ring-1 ring-white/20 backdrop-blur">
              <ContentIcon name={repair.icon} className="size-12" />
            </span>
          </div>
        }
      >
        <ContactActions message={whatsappMessage({ repair: repair.name, locale })} />
      </PageIntro>

      <section className="py-10 lg:py-14">
        <div className="container-page grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20">
          <div className="space-y-5 text-lg leading-relaxed text-pretty text-ink-soft">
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
            {prices.length > 0 && (
              <div className="pt-4">
                <h2 className="text-title font-semibold text-ink">
                  {t("Kosten chemische reiniging", "Chemical cleaning costs")}
                </h2>
                <dl className="mt-4 divide-y divide-line border-y border-line text-base">
                  {prices.map((r) => (
                    <div key={r.label} className="flex justify-between gap-6 py-3">
                      <dt className="text-ink">{r.label}</dt>
                      <dd className="shrink-0 font-semibold text-ink tabular-nums">{r.price}</dd>
                    </div>
                  ))}
                </dl>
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
                {d.body.some((p) => /drie uitkomsten|three possible outcomes/.test(p)) ? (
                  <Outcomes items={d.bullets} />
                ) : d.bullets.length > 0 && (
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
              <ul className="mt-4 flex flex-wrap gap-2">
                {relevantBrands.map((b) => (
                  <li key={b.key}>
                    <Link
                      href={b.href}
                      className="block rounded-full bg-surface px-4 py-2 text-sm text-ink ring-1 ring-line transition-colors hover:bg-accent hover:text-white hover:ring-accent"
                    >
                      {b.label}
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

      {examples.length > 0 && (
        <section className="border-t border-line py-10 lg:py-14">
          <div className="container-page">
            <h2 className="text-title font-semibold text-ink">
              {t(`${repair.name} voor populaire modellen`, `${repair.name} for popular models`)}
            </h2>
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {examples.map((d) => (
                <li key={d.id}>
                  <DeviceCard device={d} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <HowItWorks
        lastStep={
          water
            ? t(
                "Ik reinig je toestel chemisch. Een telefoon, tablet of Nintendo Switch is gemiddeld in 1-2 werkdagen klaar, een MacBook in 2 tot 4 werkdagen (uitgezonderd zon- en feestdagen).",
                "I chemically clean your device. A phone, tablet or Nintendo Switch is ready in 1-2 working days on average, a MacBook in 2 to 4 working days (excluding Sundays and public holidays).",
              )
            : undefined
        }
      />
      <Faq items={faqItems} />
      <div className="pt-10 lg:pt-14">
        <FinalCta message={whatsappMessage({ repair: repair.name, locale })} />
      </div>
      <JsonLd data={serviceJsonLd({ name: repair.name, path: localizePath(repairPath(repair.slug), locale), offers: [] })} />
    </>
  );
}
