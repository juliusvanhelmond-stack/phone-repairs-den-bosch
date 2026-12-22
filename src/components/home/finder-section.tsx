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
    <section id="toestel-zoeken" className="relative isolate lg:-scroll-mt-[4.5rem] overflow-hidden bg-mist py-10 lg:py-14">
      <Aura variant="center" />
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow={t("Toestel zoeken", "Find your device")}
            title={t("Wat kost jouw reparatie?", "What does your repair cost?")}
            intro={t("Selecteer je toestel en de gewenste reparatie.\nJe ziet direct de prijs, inclusief montage en btw. Dus geen verrassingen achteraf.", "Select your device and the repair you need.\nYou see the price straight away, including fitting and VAT. So no surprises afterwards.")}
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
