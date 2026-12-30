import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppleChooser } from "@/components/devices/apple-chooser";
import { BrandLabel } from "@/components/devices/brand-logo";
import { BRAND_MARKS } from "@/components/devices/brand-marks";
import { BrandModelSearch } from "@/components/devices/brand-model-search";
import { DeviceStage } from "@/components/devices/device-stage";
import { ModelTiles } from "@/components/devices/model-tiles";
import { Faq } from "@/components/home/faq";
import { FinalCta } from "@/components/home/final-cta";
import { Link } from "@/components/i18n/link";
import { SectionCard } from "@/components/landing/landing-template";
import { PageIntro } from "@/components/layout/page-intro";
import { JsonLd } from "@/components/ui/json-ld";
import {
  blogPath,
  brandPath,
  brands,
  categories,
  devicesForBrand,
  getBlogPost,
  getBrand,
  localizeCategory,
  localizeLanding,
  oppoText,
  showcaseDevice,
} from "@/lib/catalog";
import { getI18n } from "@/lib/i18n-server";
import { localizePath, type Translate } from "@/lib/i18n";
import { SWITCH_PAGE } from "@/lib/moved-paths";
import { brandPriceSentence, brandQuestions } from "@/lib/price-lines";
import { pageMetadata, serviceJsonLd } from "@/lib/seo";

// All valid params are prerendered; unknown params must return a real 404,
// so `notFound()` runs outside Suspense and navigation waits for the static page.
export const instant = false;

export function generateStaticParams() {
  return brands.filter((b) => brandPath(b.id) !== SWITCH_PAGE).map((b) => ({ brand: b.id }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/reparaties/[brand]">): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const brand = getBrand((await params).brand);
  if (!brand) return {};
  const name = brand.id === "apple" ? t("iPhone, iPad en MacBook", "iPhone, iPad and MacBook") : brand.name;
  // "30 minutes" holds for phones only: not for tablet or console brands, nor Apple with iPad and MacBook.
  const quick = brand.id !== "apple" && devicesForBrand(brand.id, "smartphone").length > 0;
  return pageMetadata({
    title: (locale === "nl" && brand.seo?.title) || t(`${name} reparatie in Den Bosch`, `${name} repair in Den Bosch`),
    description:
      (locale === "nl" && brand.seo?.description) ||
      t(
        `${name} laten repareren in Den Bosch. Kies je model en bekijk welke reparaties mogelijk zijn. ${quick ? "Op afspraak, meestal binnen 30 minuten." : "Met de prijs vooraf, op afspraak."}`,
        `Have your ${name} repaired in Den Bosch. Choose your model and see which repairs are possible. ${quick ? "By appointment, usually within 30 minutes." : "Price upfront, by appointment."}`,
      ),
    path: brandPath(brand.id),
    locale,
  });
}

const link = "font-medium text-accent-strong underline underline-offset-4 hover:text-accent";

/** A few lines of its own for the brands visitors ask for most (OPPO has the shop's own text). */
function brandText(brandId: string, t: Translate) {
  if (brandId === "samsung")
    return (
      <>
        {t(
          "Galaxy S, Galaxy A, Galaxy Note, Z Fold of Z Flip: kies hierboven je model en je ziet per reparatie wat het kost. Weet je nog niet wat er kapot is? Loop dan eerst de tips na in",
          "Galaxy S, Galaxy A, Galaxy Note, Z Fold or Z Flip: choose your model above and see the price per repair. Not sure yet what is broken? First go through the tips in",
        )}{" "}
        {getBlogPost("samsung-problemen-oplossen") && (
          <Link href={blogPath("samsung-problemen-oplossen")} className={link}>
            {t("Samsung problemen oplossen", "Solving Samsung problems")}
          </Link>
        )}
        .
      </>
    );
  if (brandId === "google")
    return t(
      "Van de Pixel a-modellen tot de Pixel Pro en Pro Fold: kies hierboven je Pixel en je ziet per reparatie wat het kost. Bij een Fold staan het buiten- en binnenscherm apart in de prijslijst.",
      "From the Pixel a models to the Pixel Pro and Pro Fold: choose your Pixel above and see the price per repair. For a Fold the outer and inner screen are listed separately.",
    );
  if (brandId === "xiaomi")
    return (
      <>
        {t("Kies hierboven je Xiaomi en je ziet per reparatie wat het kost. Heb je een ander toestel van Xiaomi? Bekijk dan de prijzen voor", "Choose your Xiaomi above and see the price per repair. Another phone made by Xiaomi? See the prices for")}{" "}
        {["redmi", "poco"]
          .filter((id) => getBrand(id))
          .map((id, i) => (
            <span key={id}>
              {i > 0 && t(" en ", " and ")}
              <Link href={brandPath(id)} className={link}>
                {getBrand(id)?.name}
              </Link>
            </span>
          ))}
        .
      </>
    );
  return null;
}
const WITH_QUESTIONS = ["samsung", "google", "oppo", "xiaomi"];

export default async function BrandPage({ params }: PageProps<"/[lang]/reparaties/[brand]">) {
  const { locale, t } = await getI18n();
  const brand = getBrand((await params).brand);
  if (!brand) notFound();
  if (brand.id === "apple") return <AppleChooser />;

  const sections = categories
    .filter((c) => brand.categories.includes(c.id))
    .map((c) => ({ category: localizeCategory(c, locale), devices: devicesForBrand(brand.id, c.id) }));
  const name = brand.name;
  // Nobody says "mijn Google": the phone is called Pixel.
  const device = brand.id === "google" ? "Google Pixel" : name;
  const phones = devicesForBrand(brand.id, "smartphone");
  const text = brandText(brand.id, t);
  const oppo = brand.id === "oppo" && oppoText ? localizeLanding(oppoText, locale) : null;

  return (
    <>
      <PageIntro
        crumbs={[
          { name: t("Reparaties", "Repairs"), href: "/reparaties" },
          { name, href: brandPath(brand.id) },
        ]}
        title={t(`${name} reparatie`, `${name} repair`)}
        beside="not-on-phones"
        aside={<DeviceStage device={showcaseDevice(sections[0].devices)} lazy />}
        intro={
          <>
            {t(
              `Selecteer je ${name} toestel om te zien welke reparaties mogelijk zijn. Staat je toestel of defect er niet tussen? Weet je niet wat er defect is? Neem contact met me op, dan kijk ik graag met je mee.`,
              `Select your ${name} device to see which repairs are possible. Device or problem not listed? Not sure what's wrong? Get in touch and I'll gladly help you figure it out.`,
            )}
            <span className="mt-3 block empty:hidden">{brandPriceSentence(phones.length ? phones : sections.flatMap((s) => s.devices), device, locale)}</span>
          </>
        }
      >
        <BrandModelSearch brandName={name} />
        {sections.length > 1 && (
          <nav aria-label={t("Categorieën", "Categories")} className="mt-4 flex flex-wrap gap-2">
            {sections.map((s) => (
              <a
                key={s.category.id}
                href={`#${s.category.id}`}
                className="rounded-full bg-surface px-4 py-2 text-sm text-accent-strong ring-1 ring-line transition-colors hover:bg-accent hover:text-white hover:ring-accent"
              >
                {s.category.plural}
              </a>
            ))}
          </nav>
        )}
      </PageIntro>

      <div id="modellen">
        {sections.map((s, i) => (
          <section key={s.category.id} id={s.category.id} data-model-group className={i % 2 ? "bg-mist py-10 lg:py-14" : "py-10 lg:py-14"}>
            <div className="container-page">
              {/* The brand's own logo in place of its name (Martijn, 2026-12-30); lowercase after the brand (client request 2026-12-02).
                  Google: the G with "Google Pixel" written out instead of the Pixel wordmark (Martijn, 2026-12-30). */}
              <h2 className="flex flex-wrap items-center gap-x-[0.35em] text-title font-semibold text-ink">
                <BrandLabel brandId={brand.id === "google" ? "google-pixel" : brand.id} name={device} mark={BRAND_MARKS[brand.id]} /> {s.category.plural.toLowerCase()}
              </h2>
              <ModelTiles devices={s.devices} />
            </div>
          </section>
        ))}
      </div>

      {(text || oppo) && (
        <section className="border-t border-line py-10 lg:py-14">
          <div className="container-page">
            <h2 className="text-title font-semibold text-ink">{t(`${device} laten repareren in Den Bosch`, `Have your ${device} repaired in Den Bosch`)}</h2>
            {text && <p className="mt-4 max-w-read leading-relaxed text-pretty text-ink-soft">{text}</p>}
            {oppo && (
              <>
                <p className="mt-4 max-w-read leading-relaxed text-pretty text-ink-soft">{oppo.intro}</p>
                <div className="mt-6 grid items-start gap-3 md:grid-cols-2">
                  {oppo.sections.map((s) => (
                    <SectionCard key={s.heading} section={s} t={t} />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}
      {WITH_QUESTIONS.includes(brand.id) && (
        <Faq items={brandQuestions(phones, device, locale)} title={t(`Vragen over ${device} reparatie`, `Questions about ${device} repair`)} />
      )}
      <div className="pt-4">
        <FinalCta title={t(`Je ${device} laten repareren?`, `Have your ${device} repaired?`)} quick={phones.length > 0} />
      </div>
      <JsonLd data={serviceJsonLd({ name: t(`${name} reparatie`, `${name} repair`), path: localizePath(brandPath(brand.id), locale), offers: [] })} />
    </>
  );
}
