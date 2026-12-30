import { Fragment } from "react";
import { Link } from "@/components/i18n/link";
import { BRAND_MARKS } from "@/components/devices/brand-marks";
import { DeviceFinder } from "@/components/devices/device-finder";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { brandLabel, brands, categories, devicePath, localizeCategory, localizeRepair, repairs } from "@/lib/catalog";
import { exampleModel, popularPrices } from "@/lib/price-lines";
import { getI18n } from "@/lib/i18n-server";
import { site } from "@/lib/site";
import { Aura } from "@/components/ui/aura";

export async function FinderSection() {
  const { locale, t } = await getI18n();
  // Three real prices under the finder, from the price lists (2026-12-29).
  const screens = popularPrices("scherm-vervangen", locale);
  const iphone = exampleModel(screens.map((m) => m.device));
  const examples = [
    screens.find((m) => m.device === iphone),
    popularPrices("batterij-vervangen", locale).find((m) => m.device !== iphone && m.device.brandId === "apple"),
    screens.find((m) => m.device.brandId === "samsung"),
  ].filter((m) => m !== undefined);
  return (
    <section id="toestel-zoeken" className="relative isolate lg:-scroll-mt-[4.5rem] overflow-hidden bg-mist py-10 lg:py-14">
      <Aura variant="center" />
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow={t("Toestel zoeken", "Find your device")}
            title={t("Wat kost mijn reparatie?", "What does my repair cost?")}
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
            contact={{
              phoneDisplay: site.phone.display,
              phoneHref: site.phone.href,
              email: site.email,
              whatsappNumber: site.whatsapp?.number ?? null,
            }}
          />
        </Reveal>
        {examples.length > 0 && (
          <p className="mt-6 text-center text-base leading-relaxed text-pretty text-muted">
            {t("Bijvoorbeeld:", "For example:")}{" "}
            {examples.map(({ device, line }, i) => (
              <Fragment key={device.id}>
                {i > 0 && ", "}
                <Link href={`${devicePath(device)}#prijs-${line.repairId}`} className="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink">
                  {`${device.name} ${line.label.toLowerCase()} ${line.price}`}
                </Link>
              </Fragment>
            ))}
            .
          </p>
        )}
      </div>
    </section>
  );
}
