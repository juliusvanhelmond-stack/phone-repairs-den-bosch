import { Link } from "@/components/i18n/link";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import portraitPhoto from "@/assets/photos/martijn-portrait.jpg";
import workplacePhoto from "@/assets/photos/martijn-workplace.jpg";
import bannerPhoto from "@/assets/photos/martijn-home.jpg";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { Aura } from "@/components/ui/aura";
import { getI18n } from "@/lib/i18n-server";

// newPhoto: the homepage shows the banner photo (2026-12-20); /over-ons keeps the old portrait here.
export async function About({ withLink = true, newPhoto = true }: { withLink?: boolean; newPhoto?: boolean }) {
  const { t } = await getI18n();
  const facts = [
    { value: "±30 min", label: t("voor de meeste reparaties", "for most repairs") },
    { value: t("7 dagen", "7 days"), label: t("per week open, ook ’s avonds", "a week, evenings included") },
    { value: t("Gratis", "Free"), label: t("parkeren voor de deur", "parking right outside") },
  ];
  return (
    <section className="relative isolate overflow-hidden py-10 lg:py-14">
      <Aura variant="soft" className="rotate-180" />
      <div className="container-page grid items-center gap-14 max-md:gap-8 lg:grid-cols-2 lg:gap-20">
        <Reveal className="order-2 lg:order-1">
          {/* /over-ons keeps its workbench photo on phones (client mail 2026-12-11). */}
          {!newPhoto && (
            <div className="relative mx-auto aspect-[5/4] w-full max-w-[20rem] overflow-hidden rounded-[var(--radius-panel)] bg-mist shadow-[var(--shadow-soft)] ring-1 ring-line md:hidden">
              <Image
                src={workplacePhoto}
                alt={t(
                  "Martijn van Phone Repairs aan zijn werkplek met reparatiegereedschap",
                  "Martijn of Phone Repairs at his workbench with repair tools",
                )}
                fill
                placeholder="blur"
                sizes="20rem"
                className="object-cover object-[42%_40%]"
              />
            </div>
          )}
          <div className={`relative aspect-[5/4] overflow-hidden rounded-[var(--radius-panel)] bg-mist shadow-[var(--shadow-soft)] ring-1 ring-line max-md:mx-auto max-md:max-w-[20rem] ${newPhoto ? "" : "max-md:hidden"}`}>
            <Image
              src={newPhoto ? bannerPhoto : portraitPhoto}
              alt={t(
                "Martijn, eigenaar en technicus van Phone Repairs",
                "Martijn, owner and technician of Phone Repairs",
              )}
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 40vw, 100vw"
              className={newPhoto ? "object-cover object-[50%_18%]" : "object-cover object-[55%_35%]"}
            />
          </div>
        </Reveal>
        <div className="order-1 lg:order-2">
          <Reveal>
            <SectionHeading
              eyebrow={t("Over Phone Repairs", "About Phone Repairs")}
              title={t("Jouw onafhankelijke reparatiespecialist in Den Bosch", "Your independent repair specialist in Den Bosch")}
              intro={t(
                "Als Mobile Device Engineer combineer ik ruim 20 jaar reparatie-ervaring met uitgebreide technische kennis en professionele apparatuur. Ik repareer smartphones, tablets, MacBooks en Nintendo Switch-consoles.\n\nIk werk uitsluitend op afspraak, zodat ik alle aandacht heb voor jou en je toestel. Je kunt meekijken tijdens de reparatie, waarbij ik zorgvuldig omga met je toestel en persoonlijke gegevens.",
                "As a Mobile Device Engineer I combine over 20 years of repair experience with extensive technical knowledge and professional equipment. I repair smartphones, tablets, MacBooks and Nintendo Switch consoles.\n\nI work by appointment only, so I can give you and your device my full attention. You can watch during the repair, and I handle your device and personal data with care.",
              )}
            />
          </Reveal>
          <Reveal delay={0.1}>
            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-8">
              {facts.map((f) => (
                <div key={f.value}>
                  <dt className="sr-only">{f.label}</dt>
                  <dd className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{f.value}</dd>
                  <dd className="mt-1 text-sm leading-snug text-muted">{f.label}</dd>
                </div>
              ))}
            </dl>
            {/* Not on /over-ons itself, where it led to the same page (client report 2026-10-29). */}
            {withLink && (
            <Link
              href="/over-ons"
              className="mt-10 inline-flex items-center gap-1.5 text-[0.9375rem] font-medium text-accent-strong hover:text-accent"
            >
              {t("Meer over Phone Repairs", "More about Phone Repairs")}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
