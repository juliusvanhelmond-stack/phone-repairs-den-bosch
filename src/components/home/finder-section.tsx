import { BRAND_MARKS } from "@/components/devices/brand-marks";
import { DeviceFinder } from "@/components/devices/device-finder";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { brandLabel, brands, categories, finderIndex, localizeCategory, localizeRepair, repairs } from "@/lib/catalog";
import { getI18n } from "@/lib/i18n-server";
import { site } from "@/lib/site";
import { Aura } from "@/components/ui/aura";

export async function FinderSection() {
  const { locale, t } = await getI18n();
  return (
    <section id="toestel-zoeken" className="relative isolate overflow-hidden bg-mist py-10 lg:py-14">
      <Aura variant="center" />
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow={t("Toestel zoeken", "Find your device")}
            // Five steps, like the progress bar (client report 2026-10-19).
            title={t("In vijf stappen naar jouw reparatieprijs", "Your repair price in five steps")}
            // Two lines, the break after the first sentence (client request 2026-12-18).
            intro={
              <>
                {t("Kies je toestel, merk, model en reparatie en zie meteen de prijs.", "Choose your device, brand, model and repair and see the price right away.")}
                <br />
                {/* The heading column is max-w-2xl; from lg the second sentence may run wider than it so it stays on one line. */}
                <span className="lg:whitespace-nowrap">
                  {t(
                    "Daarna vraag je direct een afspraak aan, of bel of app ons direct voor een afspraak.",
                    "Then request an appointment, or call or message us directly for an appointment.",
                  )}
                </span>
              </>
            }
            className="mb-10 lg:mb-12"
          />
        </Reveal>
        <Reveal delay={0.05}>
          <DeviceFinder
            categories={categories
              .map((c) => localizeCategory(c, locale))
              .map(({ id, name, plural, description }) => ({ id, name, plural, description }))}
            brands={brands.map(({ id, name, categories }) => ({
              id,
              name,
              categories,
              labels: Object.fromEntries(categories.map((c) => [c, brandLabel(id, c)])),
              mark: BRAND_MARKS[id] ?? null,
            }))}
            repairs={repairs.map((r) => localizeRepair(r, locale)).map(({ id, name, summary, icon, categories, advice }) => ({
              id,
              name,
              summary,
              icon,
              categories,
              advice,
            }))}
            devices={finderIndex()}
            contact={{
              phoneDisplay: site.phone.display,
              phoneHref: site.phone.href,
              email: site.email,
              whatsappNumber: site.whatsapp?.number ?? null,
            }}
          />
        </Reveal>
      </div>
    </section>
  );
}
