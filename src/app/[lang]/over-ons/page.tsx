import type { Metadata } from "next";
import { About } from "@/components/home/about";
import { FinalCta } from "@/components/home/final-cta";
import { Location } from "@/components/home/location";
import { Trust } from "@/components/home/trust";
import { DemoNote } from "@/components/devices/demo-note";
import { PageIntro } from "@/components/layout/page-intro";
import { getI18n } from "@/lib/i18n-server";
import { pageMetadata } from "@/lib/seo";
import { Skyline } from "@/components/ui/skyline";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import aboutJson from "@/content/over-ons.json";
import type { Locale } from "@/lib/i18n";
import Image from "next/image";
import martijnBanner from "@/assets/photos/martijn-banner.jpg";
import laser from "@/assets/photos/werkplaats-laser.jpg";
import soldering from "@/assets/photos/martijn-soldering.jpg";
import workplace from "@/assets/photos/martijn-workplace.jpg";
import yuki from "@/assets/photos/yuki.jpg";
import { Aura } from "@/components/ui/aura";
import { storyParts } from "@/lib/about-story";
import { cn } from "@/lib/utils";

// The text is edited by the shop in the CMS ("Over ons", src/content/over-ons.json, client request
// 2026-10-29). It started from the original about pages (/over-phone-repairs/ and
// /veelgestelde-vragen/over-ons-en-onze-passie/); the owner confirmed 20+ years of experience (mail 2026-10-29).
type AboutText = { title: string; intro: string; storyEyebrow: string; storyTitle: string; story: string };
function aboutText(locale: Locale): AboutText {
  const nl = aboutJson as AboutText & { en?: Partial<AboutText> };
  const pick = (k: keyof AboutText) => (locale === "en" && nl.en?.[k]?.trim()) || nl[k] || "";
  return { title: pick("title"), intro: pick("intro"), storyEyebrow: pick("storyEyebrow"), storyTitle: pick("storyTitle"), story: pick("story") };
}

const photoFrame = "relative overflow-hidden rounded-[var(--radius-panel)] bg-mist shadow-[var(--shadow-soft)] ring-1 ring-line";

/** A story paragraph; a full spoken sentence (“…”) in it stands out as a quote, in its place in the text. */
function Paragraph({ text }: { text: string }) {
  return text.split(/(“[^”]{40,}”)/).map((part, i) =>
    i % 2 ? (
      <blockquote key={i} className="border-l-4 border-accent pl-5 text-title font-semibold text-balance text-ink">
        {part}
      </blockquote>
    ) : (
      part.trim() && <p key={i}>{part.trim()}</p>
    ),
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({
    title: t("Over Martijn en Phone Repairs", "About Martijn and Phone Repairs"),
    description: t(
      "Maak kennis met Martijn, mobile device engineer in Den Bosch met meer dan 20 jaar ervaring. Persoonlijk advies en reparatie op afspraak.",
      "Meet Martijn, mobile device engineer in Den Bosch with over 20 years of experience. Personal advice and repairs by appointment.",
    ),
    path: "/over-ons",
    locale,
  });
}

export default async function AboutPage() {
  const { locale, t } = await getI18n();
  const text = aboutText(locale);
  const [opening, ...parts] = storyParts(text.story);
  const passion = parts.find((p) => !p.heading);
  // Each photo goes with the part that mentions what it shows, so it follows the text when the shop edits it.
  const photos = [
    { about: /Yuki/, src: yuki, alt: t("De kantoorhond van Phone Repairs", "The Phone Repairs office dog"), position: "object-[50%_40%]" },
    { about: /ESD/, src: laser, alt: t("Lasermachine in de werkplaats van Phone Repairs", "Laser machine in the Phone Repairs workshop"), position: "object-[50%_72%]" },
    { about: /meekijken|watch/i, src: soldering, alt: t("Martijn soldeert onder de microscoop", "Martijn soldering under the microscope"), position: "object-[45%_50%]" },
  ];
  return (
    <>
      <PageIntro
        crumbs={[{ name: t("Over ons", "About us"), href: "/over-ons" }]}
        eyebrow={t("Over ons", "About us")}
        title={text.title}
        intro={text.intro}
        aside={
          // Martijn in front of the shop's banner (sent by the owner, mail 2026-11-04), in the space right of the intro.
          <div className="mx-auto w-full max-w-xs sm:max-w-sm lg:max-w-md">
            <Image
              src={martijnBanner}
              alt={t("Martijn van Phone Repairs voor het spandoek van de winkel", "Martijn of Phone Repairs in front of the shop's banner")}
              priority
              sizes="(min-width: 1024px) 28rem, (min-width: 640px) 24rem, 20rem"
              className="aspect-square w-full rounded-[var(--radius-panel)] object-cover shadow-[var(--shadow-lift)] ring-1 ring-white/10"
            />
          </div>
        }
        bottom={<Skyline className="text-accent-strong/40" title={t("Skyline van Den Bosch", "Den Bosch skyline")} />}
      >
        <DemoNote className="max-w-2xl">
          {t(
            "Het verhaal hieronder is samengevat uit de huidige pagina’s ‘Over Phone Repairs’ en ‘Over ons en onze passie’. De volledige tekst en een echte foto van Martijn of de werkplaats komen bij de migratie.",
            "The story below is summarised from the current pages ‘Over Phone Repairs’ and ‘Over ons en onze passie’. The full text and a real photo of Martijn or the workshop follow with the migration.",
          )}
        </DemoNote>
      </PageIntro>
      <section className="py-10 lg:py-14">
        <div className="container-page grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <Reveal className="flex flex-col">
            <SectionHeading eyebrow={text.storyEyebrow} title={text.storyTitle} />
            {/* Fills the column beside the text; not below lg, where About (phones) shows this photo already. */}
            <div className={cn(photoFrame, "mt-10 min-h-80 flex-1 max-lg:hidden")}>
              <Image
                src={workplace}
                alt={t("Martijn van Phone Repairs aan zijn werkplek met reparatiegereedschap", "Martijn of Phone Repairs at his workbench with repair tools")}
                fill
                placeholder="blur"
                sizes="40vw"
                className="object-cover object-[42%_40%]"
              />
            </div>
          </Reveal>
          <Reveal className="space-y-5 text-base leading-relaxed text-pretty text-muted">
            {opening.paragraphs.map((p, i) => (i === 0 ? <p key={p} className="text-title text-ink">{p}</p> : <Paragraph key={p} text={p} />))}
          </Reveal>
        </div>
      </section>
      {passion && (
        <section className="tone-dark relative isolate overflow-hidden py-10 lg:py-14">
          <Aura variant="dark" />
          <Reveal className="container-page">
            <p className="max-w-4xl text-title font-semibold text-balance text-ink">{passion.paragraphs[0]}</p>
            <div className="mt-8 grid gap-x-10 gap-y-5 leading-relaxed text-pretty text-muted max-lg:text-base lg:mt-10 lg:grid-cols-3">
              {passion.paragraphs.slice(1).map((p) => (
                <p key={p} className="lg:border-t lg:border-line lg:pt-6">{p}</p>
              ))}
            </div>
          </Reveal>
        </section>
      )}
      <section className="py-10 lg:py-14">
        <div className="container-page space-y-14 lg:space-y-24">
          {parts.filter((p) => p.heading).map(({ heading, paragraphs }, i) => {
            const photo = photos.find((f) => f.about.test([heading, ...paragraphs].join(" ")));
            return (
              <div key={heading} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-20">
                {photo && (
                  <Reveal className={cn(photoFrame, "aspect-[4/3] md:max-lg:aspect-[2/1]", i % 2 === 0 && "lg:order-2")}>
                    <Image src={photo.src} alt={photo.alt} fill placeholder="blur" sizes="(min-width: 1024px) 36rem, 100vw" className={cn("object-cover", photo.position)} />
                  </Reveal>
                )}
                <Reveal>
                  <h2 className="text-title font-semibold text-balance text-ink">{heading}</h2>
                  <div className="mt-5 space-y-5 text-base leading-relaxed text-pretty text-muted">
                    {paragraphs.map((p) => (
                      <Paragraph key={p} text={p} />
                    ))}
                  </div>
                </Reveal>
              </div>
            );
          })}
        </div>
      </section>
      <About withLink={false} newPhoto={false} />
      <Trust />
      <Location />
      <FinalCta />
    </>
  );
}
