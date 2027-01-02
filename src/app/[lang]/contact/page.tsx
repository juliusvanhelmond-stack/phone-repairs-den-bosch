import type { Metadata } from "next";
import Image from "next/image";
import banner from "@/assets/photos/martijn-home.jpg";
import { MapEmbed } from "@/components/contact/map-embed";
import { ContactDetails } from "@/components/home/location";
import { ReviewsLink } from "@/components/contact/reviews-link";
import { PageIntro } from "@/components/layout/page-intro";
import { ContactActions } from "@/components/contact/contact-actions";
import { Skyline } from "@/components/ui/skyline";
import { getI18n } from "@/lib/i18n-server";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { tidy } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({
    title: t("Contact en route Den Bosch", "Contact and directions Den Bosch"),
    description: t(
      `Neem contact op met Phone Repairs in Den Bosch: WhatsApp of bel ${site.phone.display}, of mail ${site.email}.`,
      `Contact Phone Repairs in Den Bosch: WhatsApp or call ${site.phone.display}, or e-mail ${site.email}.`,
    ),
    path: "/contact",
    locale,
  });
}

export default async function ContactPage() {
  const { t } = await getI18n();
  return (
    <>
      <PageIntro
        crumbs={[{ name: "Contact", href: "/contact" }]}
        title={t("Ik help je graag verder", "I'm happy to help")}
        intro={
          // Each sentence on its own line, with Martijn's name (Martijn, 2027-01-01); xl:w-max: on desktop it fits without wrapping.
          <>
            <span className="block">
              {t("Je bereikt Martijn van Phone Repairs het snelst via WhatsApp.", "WhatsApp is the fastest way to reach Martijn of Phone Repairs.")}
            </span>{" "}
            <span className="block xl:w-max">
              {tidy(
                t(
                  "Bellen kan natuurlijk ook, en voor minder dringende vragen kun je Martijn mailen.",
                  "You can of course also call, and for less urgent questions you can e-mail Martijn.",
                ),
              )}
            </span>
          </>
        }
        beside="not-on-phones"
        aside={
          // Martijn in front of the banner, the photo he picked; desktop and tablet only (Martijn, 2026-12-31).
          <Image
            src={banner}
            alt={t("Martijn van Phone Repairs voor het spandoek van de winkel", "Martijn of Phone Repairs in front of the shop's banner")}
            fetchPriority="high"
            sizes="42vw"
            className="aspect-[5/4] w-full rounded-[var(--radius-panel)] object-cover object-top shadow-[var(--shadow-lift)] ring-1 ring-white/10"
          />
        }
      >
        <ContactActions />
      </PageIntro>
      <section className="py-10 lg:py-14">
        <div className="container-page grid gap-4 lg:grid-cols-[1fr_1.2fr]">
          <div className="rounded-[var(--radius-card)] bg-surface p-6 shadow-[var(--shadow-soft)] ring-1 ring-line sm:p-8">
            <h2 className="text-title font-semibold text-ink">{site.name}</h2>
            <ContactDetails className="mt-4" />
            <ReviewsLink className="mt-4 flex w-fit" />
            {/* Company details (client request 2026-11-03); labels bold with a colon (Martijn, 2027-01-01). */}
            <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 border-t border-line pt-5 text-sm sm:gap-x-6">
              <dt className="font-bold text-muted">{t("KvK:", "Chamber of Commerce:")}</dt>
              <dd className="text-ink tabular-nums">{site.company.kvk}</dd>
              <dt className="font-bold text-muted">{t("Btw-id:", "VAT ID:")}</dt>
              <dd className="text-ink tabular-nums">{site.company.vat}</dd>
              <dt className="font-bold text-muted">IBAN:</dt>
              <dd className="text-ink tabular-nums">{site.company.iban}</dd>
            </dl>
          </div>
          <MapEmbed className="min-h-80" appleMaps />
        </div>
        {/* Closes the page (Martijn, 2026-12-30). */}
        <div className="container-page mt-10 lg:mt-14">
          <Skyline className="text-accent-strong/45" title={t("Skyline van Den Bosch", "Den Bosch skyline")} />
        </div>
      </section>
    </>
  );
}
