import { CleaningPrices } from "@/components/repairs/cleaning-prices";
import { RaisedEuro } from "@/components/repairs/row-badges";
import { WaterResistance } from "@/components/repairs/water-resistance";
import { Outcomes } from "@/components/repairs/outcomes";
import { ScreenComparison, comparisonRows } from "@/components/repairs/screen-comparison";
import { motherboardBlock } from "@/components/repairs/motherboard";
import { Link } from "@/components/i18n/link";
import { ArrowRight, ArrowUpRight, Check, X } from "lucide-react";
import Image from "next/image";
import { Fragment } from "react";
import { BrandLabel } from "@/components/devices/brand-logo";
import { BRAND_MARKS } from "@/components/devices/brand-marks";
import { DemoNote } from "@/components/devices/demo-note";
import { DeviceCard } from "@/components/devices/device-card";
import { ModelTiles } from "@/components/devices/model-tiles";
import { FinalCta } from "@/components/home/final-cta";
import { Location } from "@/components/home/location";
import { Trust } from "@/components/home/trust";
import { DeviceStage } from "@/components/devices/device-stage";
import { PageIntro } from "@/components/layout/page-intro";
import { IconTile } from "@/components/ui/icon-tile";
import { ContactActions } from "@/components/contact/contact-actions";
import { WhatsAppCard } from "@/components/contact/whatsapp-card";
import { checkmarks } from "@/components/ui/linked-text";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Crumb } from "@/components/ui/breadcrumbs";
import { areasByPlace, devicesForBrand, localizeLanding, popularDevices, repairPath, showcaseDevice } from "@/lib/catalog";
import type { Translate } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";
import { APPLE_PAGES, SWITCH_PAGE } from "@/lib/moved-paths";
import { site } from "@/lib/site";
import { APPLE_BATTERY_PAGE, APPLE_SCREEN_PAGE, cn, splitHeading, tidy } from "@/lib/utils";
import type { DeviceModel, LandingImage, LandingPage, LandingSection } from "@/types/content";
import type { StaticImageData } from "next/image";
import moederbordIcon from "@/assets/page-icons/moederbord-reparatie-den-bosch.webp";
import dataRecoveryIcon from "@/assets/page-icons/data-recovery.png";
import telefoonEnTabletHulpIcon from "@/assets/page-icons/telefoon-en-tablet-hulp.png";
import waterschadeReparatiePhoneRepairsIcon from "@/assets/page-icons/waterschade-reparatie-phone-repairs.png";
import klantenservicePhoneRepairsIcon from "@/assets/page-icons/klantenservice-phone-repairs.png";
import verzekeringIcon from "@/assets/page-icons/verzekering.png";
import origineleOnderdelenIcon from "@/assets/page-icons/originele-onderdelen-phone-repairs.png";
import preOwnedIcon from "@/assets/page-icons/pre-owned-toestellen.png";
import reparatieOpsturenIcon from "@/assets/page-icons/reparatie-opsturen.png";
import zakelijkeReparatieIcon from "@/assets/page-icons/zakelijke-reparatie.png";

/**
 * Small illustration next to the title of some info pages (client mail 2026-11-05), keyed by page id.
 * The artwork has a transparent background with black lines, so it sits on a white tile.
 */
const PAGE_ICONS: Record<string, StaticImageData> = {
  "moederbord-reparatie-den-bosch": moederbordIcon,
  "data-recovery": dataRecoveryIcon,
  "telefoon-en-tablet-hulp": telefoonEnTabletHulpIcon,
  "waterschade-reparatie-phone-repairs": waterschadeReparatiePhoneRepairsIcon,
  "klantenservice-phone-repairs": klantenservicePhoneRepairsIcon,
  "verzekering": verzekeringIcon,
  "originele-onderdelen-phone-repairs": origineleOnderdelenIcon,
  "pre-owned-toestellen": preOwnedIcon,
  // Sent by Martijn, e-mail 2 December 2026.
  "reparatie-opsturen": reparatieOpsturenIcon,
  // Sent by Martijn, e-mail 2026-12-06.
  "zakelijke-reparatie": zakelijkeReparatieIcon,
};

/**
 * Desktop layout of the section cards on the pages with blocks of very different heights, so no card is half empty:
 * water damage has the short third text below the first, beside the prices. Other pages: two per row.
 */
// shortcut: by position; a section added or moved in the CMS falls back to half width until it is set here.
const LAYOUT: Record<string, string[]> = {
  "waterschade-reparatie-phone-repairs": ["", "md:row-span-2", "", "md:col-span-2"],
  "moederbord-reparatie-den-bosch": ["md:col-span-2", "md:col-span-2", "md:col-span-2", "md:col-span-2"],
  "iphone-onderdelen-kalibreren": ["", "", "md:col-span-2"],
};

/** Pages about devices or jobs that take longer than 30 minutes. */
const SLOWER_PAGES = new Set(["nintendo-switch-reparatie", "waterschade-reparatie-phone-repairs", "moederbord-reparatie-den-bosch", "data-recovery"]);

/** Crumbs per page kind (page already localized); area pages hang under /werkgebied, FAQ topics under the FAQ. */
export function landingCrumbs(page: LandingPage, t: Translate): Crumb[] {
  const self = { name: page.title, href: page.path };
  if (page.kind === "area") return [{ name: t("Werkgebied", "Service area"), href: "/werkgebied" }, self];
  if (page.kind === "faq-topic") return [{ name: t("Veelgestelde vragen", "FAQ"), href: "/veelgestelde-vragen" }, self];
  return [self];
}

function focusDevices(page: LandingPage, t: Translate): { title: string; devices: DeviceModel[] } | null {
  switch (page.focus) {
    case undefined:
      return null;
    case "iphone":
      return { title: t("Populaire iPhones", "Popular iPhones"), devices: devicesForBrand("apple", "smartphone").sort((a, b) => Number(!!b.popular) - Number(!!a.popular)).slice(0, 8) };
    case "ipad":
      return { title: "iPads", devices: devicesForBrand("apple", "tablet").slice(0, 8) };
    default:
      return { title: t("Populaire toestellen", "Popular devices"), devices: popularDevices.slice(0, 8) };
  }
}

const FOCUS_NOUN: Record<string, [string, string]> = {
  telefoon: ["telefoon", "phone"],
  gsm: ["telefoon", "phone"],
  smartphone: ["smartphone", "smartphone"],
  mobiel: ["telefoon", "phone"],
  iphone: ["iPhone", "iPhone"],
  ipad: ["iPad", "iPad"],
  scherm: ["scherm", "screen"],
};

export async function LandingTemplate({ page: source, children }: { page: LandingPage; children?: React.ReactNode }) {
  const { locale, t } = await getI18n();
  const page = localizeLanding(source, locale);
  const focus = focusDevices(page, t);
  const noun = page.focus ? FOCUS_NOUN[page.focus] : null;
  const message =
    page.kind === "area" && noun
      ? t(
          `Hoi Phone Repairs, ik kom uit ${page.place} en wil graag een afspraak maken voor mijn ${noun[0]}.`,
          `Hi Phone Repairs, I'm from ${page.place} and would like to make an appointment for my ${noun[1]}.`,
        )
      : t(`Hoi Phone Repairs, ik heb een vraag over: ${page.title}.`, `Hi Phone Repairs, I have a question about: ${page.title}.`);
  const quick = !SLOWER_PAGES.has(page.id);
  const otherAreas = page.kind === "area" ? areasByPlace() : [];
  // An image with place 0 goes to the top of the page, beside the title (Martijn, 2026-12-31).
  const topImage = page.sections.find((s) => s.image?.after === 0)?.image;
  const sections = page.sections.map((s) => (topImage && s.image === topImage ? { ...s, image: undefined } : s));
  const imported = source.sources.some((s) => s.verification === "verified-source" && /WordPress export/.test(s.note ?? ""));

  return (
    <>
      <PageIntro
        crumbs={landingCrumbs(page, t)}
        eyebrow={page.eyebrow}
        title={page.title}
        intro={page.intro}
        beside={page.path === SWITCH_PAGE && "not-on-phones"}
        even={!!topImage}
        aside={
          page.path === SWITCH_PAGE ? (
            <DeviceStage device={showcaseDevice(devicesForBrand("nintendo"))} lazy />
          ) : (
            topImage ? <SectionImage image={topImage} className="mx-0" priority /> : PAGE_ICONS[page.id] && <IconTile src={PAGE_ICONS[page.id]} />
          )
        }
      >
        <ContactActions message={message} />
        <DemoNote className="mt-8 max-w-2xl">
          {imported
            ? t(
                `Deze pagina houdt de URL van de huidige site (${page.path}/). De tekst is overgenomen van de huidige pagina (WordPress-export).`,
                `The Dutch version keeps the URL of the current site (${page.path}/) and its original text; this English version is a short summary by us.`,
              )
            : t(
                `Deze pagina houdt de URL van de huidige site (${page.path}/). De tekst is samengesteld uit wat er nu op staat; de volledige originele tekst wordt bij de migratie overgenomen.`,
                `The Dutch version keeps the URL of the current site (${page.path}/). The text is put together from what is on it now and translated by us; the full original text follows with the migration.`,
              )}
          {page.unconfirmed.length > 0 && (
            <>
              {" "}
              {t("Ook op de huidige pagina, maar pas zichtbaar na bevestiging:", "Also on the current page, but only shown once confirmed:")}{" "}
              {page.unconfirmed.join(" ")}
            </>
          )}
        </DemoNote>
      </PageIntro>

      {/* The Switch page is the brand page too (2026-12-29): models and prices first, then the text. */}
      {page.path === SWITCH_PAGE && (
        <section id="modellen" className="pt-10 lg:pt-14">
          <div className="container-page">
            <h2 className="flex flex-wrap items-center gap-x-[0.35em] text-title font-semibold text-ink">
              {t("Kies je", "Choose your")} <BrandLabel brandId="nintendo" name="Nintendo Switch" mark={BRAND_MARKS.nintendo} />
            </h2>
            <ModelTiles devices={devicesForBrand("nintendo")} />
          </div>
        </section>
      )}

      {page.sections.length > 0 && (
        <section className="py-10 lg:py-14">
          <div className={cn("container-page grid grid-cols-1 gap-3 md:grid-cols-2", LAYOUT[page.id]?.includes("md:row-span-2") && "md:grid-cols-[1.35fr_1fr] lg:grid-cols-[1.12fr_0.88fr]")}>
            {sections.map((s, i) => (
              <div key={s.heading} className={cn(LAYOUT[page.id]?.[i], (page.sections.length === 1 || s.image || comparisonRows(s.bullets)) && "md:col-span-2")}>
                <SectionCard section={s} t={t} />
              </div>
            ))}
          </div>
        </section>
      )}

      {children}

      <section className={page.sections.length ? "pb-10 lg:pb-14" : "py-10 lg:py-14"}>
        <div className="container-page">
          <WhatsAppCard message={message} className="mx-auto max-w-2xl" />
        </div>
      </section>

      {page.focus === "scherm" && (
        <section className="pb-10 lg:pb-14">
          <div className="container-page">
            <Link
              href={repairPath("scherm-vervangen")}
              className="group flex items-center justify-between gap-6 rounded-[var(--radius-card)] bg-surface p-7 ring-1 ring-line transition-shadow hover:shadow-[var(--shadow-lift)] lg:p-9"
            >
              <span>
                <span className="block text-title font-semibold text-ink">{t("Scherm vervangen", "Screen replacement")}</span>
                <span className="mt-1 block text-ink-soft">
                  {t(
                    "Wat er gebeurt bij een schermreparatie en voor welke toestellen.",
                    "What happens during a screen repair and for which devices.",
                  )}
                </span>
              </span>
              <ArrowRight className="size-5 shrink-0 text-accent-strong transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </div>
        </section>
      )}

      {focus && (
        <section className="bg-mist py-10 lg:py-14">
          <div className="container-page">
            <SectionHeading title={focus.title} />
            <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {focus.devices.map((d) => (
                <li key={d.id}>
                  <DeviceCard device={d} />
                </li>
              ))}
            </ul>
            <Link
              href={page.focus === "iphone" ? APPLE_PAGES.smartphone : page.focus === "ipad" ? APPLE_PAGES.tablet : "/reparaties"}
              className="mt-8 inline-flex items-center gap-2 font-medium text-accent-strong hover:text-accent"
            >
              {page.focus === "iphone" ? t("Alle iPhones en prijzen", "All iPhones and prices") : page.focus === "ipad" ? t("Alle iPads en prijzen", "All iPads and prices") : t("Alle toestellen", "All devices")}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </section>
      )}

      <Trust quick={quick} />
      {page.kind === "area" && <Location />}

      {otherAreas.length > 0 && (
        <section className="py-10 lg:py-14">
          <div className="container-page">
            <h2 className="text-title font-semibold text-ink">{t("Ook voor", "Also for")}</h2>
            <ul className="mt-6 flex flex-wrap gap-2">
              {otherAreas
                .flatMap((g) => g.pages)
                .filter((p) => p.id !== page.id)
                .map((p) => localizeLanding(p, locale))
                .map((p) => (
                  <li key={p.id}>
                    <Link
                      href={p.path}
                      className="inline-block rounded-full bg-surface px-4 py-2 text-sm text-accent-strong ring-1 ring-line transition-colors hover:bg-accent hover:text-white hover:ring-accent"
                    >
                      {p.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </section>
      )}

      <div className={otherAreas.length ? "" : "pt-10 lg:pt-14"}>
        <FinalCta message={message} quick={quick} />
      </div>
    </>
  );
}

/** In CMS text, "algemene voorwaarden" links to the terms PDF (client request 2026-12-02) and the phone number calls (2026-12-27). */
const TERMS = /(algemene voorwaarden|terms and conditions)/i;
const LINKS = new RegExp(`(algemene voorwaarden|terms and conditions|${site.phone.display})`, "i");
const linkClass = "text-accent-strong underline decoration-accent decoration-2 underline-offset-4 hover:text-accent";
const linkTerms = (text: string) =>
  LINKS.test(text)
    ? text.split(LINKS).map((part, i) =>
        i % 2 === 0 ? (
          checkmarks(part)
        ) : part === site.phone.display ? (
          <a key={i} href={site.phone.href} className={`whitespace-nowrap ${linkClass}`}>
            {part}
          </a>
        ) : (
          <a key={i} href={site.legal.terms} target="_blank" rel="noopener noreferrer" className={linkClass}>
            {part}
          </a>
        ),
      )
    : checkmarks(text);

/** The pages about the part qualities, below the three qualities on the calibration page. */
const partLinks = (t: Translate) => [
  { label: t("Origineel Apple scherm", "Original Apple screen"), href: APPLE_SCREEN_PAGE },
  { label: t("Originele Apple batterij", "Original Apple battery"), href: APPLE_BATTERY_PAGE },
  { label: t("Premium Soft OLED scherm", "Premium Soft OLED screen"), href: "/iphone-premium-oled-scherm" },
  { label: t("Premium batterij", "Premium battery"), href: "/iphone-batterij-vervanging" },
];

/** Opens in full on a tap. */
function SectionImage({ image, className, priority }: { image: LandingImage; className?: string; priority?: boolean }) {
  const wide = image.width >= 1000;
  return (
    <a href={image.src} target="_blank" rel="noopener" className={cn("mx-auto block overflow-hidden rounded-2xl ring-1 ring-line", wide ? "max-w-3xl" : "max-w-xl", className)}>
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes={wide ? "(min-width: 768px) 48rem, 100vw" : "(min-width: 768px) 42rem, 100vw"}
        priority={priority}
        className="h-auto w-full"
      />
    </a>
  );
}

export function SectionCard({ section, t }: { section: LandingSection; t: Translate }) {
  const after = section.image?.after && section.image.after <= section.intro.length ? section.image.after : undefined;
  const image = section.image && <SectionImage image={section.image} className="mt-6" />;
  // Alleen een korte tekst boven een afbeelding wordt gecentreerd; secties met lijsten of veel tekst blijven links.
  const center = !!section.image && section.intro.length < 2 && !section.body.length && !section.bullets.length && !section.steps.length;
  const mentionsTerms = [...section.intro, ...section.body, ...section.bullets, ...section.steps].some((x) => TERMS.test(x));
  const comparison = comparisonRows(section.bullets);
  return (
    // The id is the jump target of the screen block on the iPhone pages.
    <div id={comparison ? "schermen-vergelijken" : undefined} className={`h-full rounded-[var(--radius-card)] bg-surface ring-1 ring-line lg:p-9 ${comparison ? "scroll-mt-24 p-5 sm:p-7" : "p-7"}`}>
      <h2 className={`text-title font-semibold text-ink ${center ? "text-center" : ""}`}>{tidy(section.heading)}</h2>
      {section.intro.map((p, i) => (
        <Fragment key={p}>
          <p className={`mt-4 max-w-read leading-relaxed text-ink-soft ${center ? "mx-auto text-center" : ""}`}>{linkTerms(p)}</p>
          {/* The image can sit between the paragraphs (CMS "Plek: na alinea nummer", client request 2026-12-06). */}
          {after === i + 1 && image}
        </Fragment>
      ))}
      {section.steps.length > 0 && (
        <ol className="mt-6 space-y-4">
          {section.steps.map((step, i) => (
            <li key={step} className="flex gap-4">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent-soft font-semibold text-accent-strong">
                {i + 1}
              </span>
              <span className="pt-1 leading-relaxed text-ink-soft">{linkTerms(step)}</span>
            </li>
          ))}
        </ol>
      )}
      {/waterdicht\?|waterproof/.test(section.heading) && section.bullets.length === 10 ? (
        <WaterResistance bullets={section.bullets} locale={t("nl", "en") as "nl" | "en"} />
      ) : comparison ? (
        <ScreenComparison rows={comparison} label={section.heading} button={t("Bekijk de prijs voor jouw iPhone", "See the price for your iPhone")} />
      ) : section.bullets.length > 0 && (
        <ul className="mt-5 space-y-2.5">
          {section.bullets.map((b) => {
            // Exclusions on the original site start with "✕": a red cross instead of a checkmark.
            const excluded = /^[✕✗✘×❌]\s*/.test(b);
            return (
              <li key={b} className="flex items-start gap-3 text-ink">
                {excluded ? (
                  <X className="mt-1 size-4 shrink-0 text-danger" strokeWidth={3} aria-hidden />
                ) : (
                  <Check className="mt-1 size-4 shrink-0 text-accent-strong" aria-hidden />
                )}
                {linkTerms(excluded ? b.replace(/^[✕✗✘×❌]\s*/, "") : b)}
              </li>
            );
          })}
        </ul>
      )}
      {/* English overlays (translations/en.json) may leave out prices: they are optional there. */}
      {/moederbord diagnose|motherboard diagnosis/i.test(section.heading) && section.prices?.length > 0 ? (
        <CleaningPrices
          prices={section.prices}
          locale={t("nl", "en") as "nl" | "en"}
          turnaround={t("Onderzoek 2-3 werkdagen", "Diagnosis 2-3 working days")}
          footnote={t("Doorlooptijd voor de meeste moederbordreparaties: 3-5 werkdagen.\nWeekenden en feestdagen niet meegeteld.", "Most motherboard repairs take 3-5 working days.\nWeekends and public holidays not included.")}
        />
      ) : /chemische reiniging|chemical cleaning/i.test(section.heading) && section.prices?.length > 0 ? (
        <CleaningPrices prices={section.prices} locale={t("nl", "en") as "nl" | "en"} />
      ) : section.prices?.length > 0 && (
        <dl className="mt-5 divide-y divide-line border-y border-line">
          {section.prices.map((r) => (
            <div key={r.label} className="flex items-start justify-between gap-6 py-3">
              <dt className="text-ink">
                {r.label}
                {r.note && <span className="mt-0.5 block text-sm text-muted">{r.note}</span>}
              </dt>
              <dd className="shrink-0 font-semibold text-ink tabular-nums"><RaisedEuro price={/^(prijs )?op aanvraag$/i.test(r.price.trim()) ? "Prijs op aanvraag" : r.price} /></dd>
            </div>
          ))}
        </dl>
      )}
      {(() => {
        // Exactly three "* Title – text" lines become outcome cards.
        const starred = section.body.filter((p) => p.startsWith("* "));
        const outcomes = starred.length === 3 && starred.every((p) => p.includes(" – ")) ? starred : [];
        // The turnaround sentence now sits in the price cards.
        const body = /chemische reiniging|chemical cleaning/i.test(section.heading) ? section.body.filter((p) => !/doorlooptijd|turnaround time/i.test(p)) : section.body;
        const motherboard = motherboardBlock(section.heading, body, t("nl", "en") as "nl" | "en");
        if (motherboard) return motherboard;
        return body.map((p) => {
          if (outcomes.includes(p)) return p === outcomes[0] && <Outcomes key={p} items={outcomes.map((o) => o.slice(2))} partLinks={/service pack/i.test(outcomes[0]) ? partLinks(t) : undefined} />;
          const { title, text } = splitHeading(p);
          return (
            <Fragment key={p}>
              {title && <h3 className="mt-6 max-w-read font-semibold text-ink">{tidy(title)}</h3>}
              <p className={`${title ? "mt-1" : "mt-4"} max-w-read leading-relaxed text-ink-soft`}>{linkTerms(text)}</p>
            </Fragment>
          );
        });
      })()}
      {mentionsTerms && (
        <a
          href={site.legal.terms}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1 font-medium text-accent-strong hover:underline"
        >
          {t("Bekijk de algemene voorwaarden", "View the terms and conditions (Dutch)")}
          <ArrowUpRight className="size-4" aria-hidden />
        </a>
      )}
      {section.image && !after && image}
    </div>
  );
}
