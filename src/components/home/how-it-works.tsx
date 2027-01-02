import { cn } from "@/lib/utils";
import Image from "next/image";
import processPhoto from "@/assets/photos/martijn-microscope.jpg";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Translate } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";

const stepsFor = (t: Translate) => [
  {
    n: "1",
    title: t("Kies je toestel", "Choose your device"),
    body: t(
      "Selecteer je merk, model en de reparatie die je nodig hebt. Zo weet je direct waar je aan toe bent.",
      "Select your brand, model and the repair you need, so you know right away where you stand.",
    ),
  },
  {
    n: "2",
    title: t("Plan je afspraak", "Plan your appointment"),
    body: t(
      "Stuur een WhatsApp-bericht of bel even, dan plannen we samen een afspraak in op een moment dat het jou uitkomt.",
      "Send a WhatsApp message or give me a call, and together we will schedule an appointment at a time that suits you.",
    ),
  },
  {
    n: "3",
    title: t("Laat je toestel repareren", "Have your device repaired"),
    body: t(
      "Je kijkt mee terwijl je toestel wordt gerepareerd. De meeste reparaties zijn binnen 30 minuten klaar.",
      "You watch while your device is repaired. Most repairs are done within 30 minutes.",
    ),
  },
];

export async function HowItWorks({ withHeading = true, withPhoto = true, light = false, lastStep }: { withHeading?: boolean; withPhoto?: boolean; light?: boolean; lastStep?: string }) {
  const { t } = await getI18n();
  const steps = stepsFor(t).map((s) => (lastStep && s.n === "3" ? { ...s, body: lastStep } : s));
  // Without the section heading (/werkwijze) the steps sit right under the H1.
  const StepHeading = withHeading ? "h3" : "h2";
  return (
    <section className={cn(!light && "tone-grey", "relative isolate overflow-hidden py-10 lg:py-14")}>
      <div className="container-page">
        {withHeading && (
          <SectionHeading title={t("Zo werkt het: maak een afspraak, kom langs en kijk gerust mee", "How it works: make an appointment, drop by and feel free to watch")} align="center" className="max-w-5xl" />
        )}
        <ol className={cn("relative grid gap-10 md:grid-cols-3 md:gap-8", withHeading && "mt-14")}>
          <span
            className="absolute top-7 right-[16.66%] left-[16.66%] hidden h-px bg-[linear-gradient(to_right,transparent,var(--color-line-strong)_12%,var(--color-line-strong)_88%,transparent)] md:block"
            aria-hidden
          />
          {steps.map((s) => (
            <li key={s.n} className="relative text-center">
              <span className="relative mx-auto grid size-14 place-items-center rounded-full bg-surface text-title font-semibold text-ink shadow-[var(--shadow-soft)] ring-1 ring-line">
                {s.n}
              </span>
              <StepHeading className="mt-7 text-title font-semibold text-ink">{s.title}</StepHeading>
              <p className="mx-auto mt-3 max-w-xs leading-relaxed text-pretty text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
        {withPhoto && <ProcessPhoto className="mt-16 lg:mt-20" />}
      </div>
    </section>
  );
}

/** The shop's photo of Martijn at the microscope, below the steps (or on its own on /werkwijze). */
export async function ProcessPhoto({ className }: { className?: string }) {
  const { t } = await getI18n();
  return (
    <Reveal className={className}>
      <figure className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-panel)] bg-mist ring-1 ring-line sm:aspect-[21/9]">
        <Image
          src={processPhoto}
          alt={t("Martijn repareert een moederbord onder de microscoop", "Martijn repairing a motherboard under the microscope")}
          fill
          placeholder="blur"
          sizes="(min-width: 1280px) 76rem, 100vw"
          className="object-cover object-[50%_50%]"
        />
        <figcaption className="tone-light absolute bottom-4 left-4 rounded-full liquid-glass [--lg-tint:70%] px-4 py-2 text-sm font-medium text-ink sm:bottom-6 sm:left-6">
          {t("Vakkundig gerepareerd,", "Expertly repaired,")} <br className="min-[27rem]:hidden" />
          {t("met aandacht voor details", "with attention to detail")}
        </figcaption>
      </figure>
    </Reveal>
  );
}
