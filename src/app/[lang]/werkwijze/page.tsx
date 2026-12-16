import type { Metadata } from "next";
import { FinalCta } from "@/components/home/final-cta";
import { FinderSection } from "@/components/home/finder-section";
import { HowItWorks, ProcessPhoto } from "@/components/home/how-it-works";
import { Trust } from "@/components/home/trust";
import { PageIntro } from "@/components/layout/page-intro";
import { getI18n } from "@/lib/i18n-server";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({
    title: t("Zo werkt een reparatie", "How a repair works"),
    description: t(
      "Toestel kiezen, afspraak maken en meekijken: zo werkt een reparatie bij Phone Repairs in Den Bosch, met de prijs vooraf en originele onderdelen.",
      "Choose your device, book an appointment and watch: how a repair works at Phone Repairs in Den Bosch, with the price upfront and original parts.",
    ),
    path: "/werkwijze",
    locale,
  });
}

export default async function ProcessPage() {
  const { t } = await getI18n();
  return (
    <>
      {/* No illustration next to the intro, so the steps come into view sooner (client request 2026-11-03). */}
      <PageIntro
        crumbs={[{ name: t("Werkwijze", "How it works"), href: "/werkwijze" }]}
        eyebrow={t("Werkwijze", "How it works")}
        title={t("Helder, persoonlijk en snel", "Clear, personal and fast")}
        intro={t(
          "Van het kiezen van je toestel tot het moment dat je weer naar buiten loopt: zo verloopt een reparatie bij Phone Repairs.",
          "From choosing your device to the moment you walk back out: this is how a repair at Phone Repairs goes.",
        )}
      />
      <HowItWorks withHeading={false} withPhoto={false} />
      {/* The device finder right below the steps (client request 2026-10-29), then the photo. */}
      <FinderSection />
      <div className="container-page pt-10 lg:pt-14">
        <ProcessPhoto />
      </div>
      <Trust />
      <div className="pt-10 lg:pt-14">
        <FinalCta />
      </div>
    </>
  );
}
