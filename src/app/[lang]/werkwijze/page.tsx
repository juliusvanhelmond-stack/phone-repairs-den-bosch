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
        title={t("Zo gaat een reparatie bij mij", "How a repair with me works")}
        intro={t(
          "Je weet vooraf wat het kost, je komt langs op afspraak en je kijkt gewoon mee terwijl ik je toestel repareer. Meestal sta je binnen een half uurtje weer buiten.",
          "You know the price upfront, you come by at the time we agreed and you simply watch while I repair your device. Most of the time you are back outside within half an hour.",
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
