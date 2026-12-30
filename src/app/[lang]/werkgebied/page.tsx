import type { Metadata } from "next";
import { Link } from "@/components/i18n/link";
import { ArrowRight } from "lucide-react";
import { FinalCta } from "@/components/home/final-cta";
import { Location } from "@/components/home/location";
import { PageIntro } from "@/components/layout/page-intro";
import { areasByPlace, localizeLanding } from "@/lib/catalog";
import { nearbyPlaces } from "@/data/nearby-places";
import { getI18n } from "@/lib/i18n-server";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const places = areasByPlace()
    .filter((g) => g.placeKind === "plaats")
    .map((g) => g.place);
  const list = (and: string) => `${places.slice(0, 5).join(", ")} ${and} ${t("meer", "more")}`;
  return pageMetadata({
    title: t("Telefoonreparatie in Den Bosch en omgeving", "Phone repair in Den Bosch and surroundings"),
    description: t(
      `Phone Repairs zit in Den Bosch en repareert ook voor klanten uit ${list("en")}. Op afspraak.`,
      `Phone Repairs is in Den Bosch and also repairs for customers from ${list("and")}. By appointment.`,
    ),
    path: "/werkgebied",
    locale,
  });
}

export default async function AreaIndexPage() {
  const { locale, t } = await getI18n();
  const groups = areasByPlace();
  // Places without their own page are listed here once: a page per village would be a doorway page to Google.
  const own = new Set(groups.map((g) => g.place));
  return (
    <>
      <PageIntro
        crumbs={[{ name: t("Werkgebied", "Service area"), href: "/werkgebied" }]}
        title={t("Vanuit de hele regio naar Den Bosch", "From all over the region to Den Bosch")}
        intro={t(
          "De werkplaats zit aan de Ploossche Hof in Den Bosch. Klanten komen uit de stad zelf en uit de plaatsen eromheen.",
          "The workshop is at Ploossche Hof in Den Bosch. Customers come from the city itself and from the surrounding towns.",
        )}
      />
      <section className="py-10 lg:py-14">
        <div className="container-page">
          <h2 className="text-title font-semibold text-ink">{t("Kies je plaats", "Choose your town")}</h2>
          {/* Area pages are Dutch only (SEO advice HV Media, 2026-12-03). */}
          {locale === "en" && <p className="mt-2 text-base text-ink-soft">These pages are in Dutch.</p>}
          {/* A compact list of place names instead of a card per place (Martijn, 2026-12-30). */}
          <ul className="mt-6 grid grid-cols-2 gap-x-6 max-[22rem]:grid-cols-1 border-t border-line sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-10">
            {groups.flatMap((g) =>
              g.pages.map((page) => {
                const { id, path, title } = localizeLanding(page, locale);
                // The place alone is enough to read; the full page title stays the name of the link.
                const at = g.pages.length === 1 ? title.indexOf(g.place) : 0;
                const text = (
                  <>
                    <span>
                      {at > 0 && <span className="sr-only">{title.slice(0, at)}</span>}
                      {at > 0 ? title.slice(at) : title}
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent-strong" aria-hidden />
                  </>
                );
                const className = "group flex min-h-12 items-center justify-between gap-2 border-b border-line py-2 font-medium text-ink hover:text-accent";
                return (
                  <li key={id}>
                    {locale === "en" ? (
                      <a href={path} hrefLang="nl" className={className}>
                        {text}
                      </a>
                    ) : (
                      <Link href={path} className={className}>
                        {text}
                      </Link>
                    )}
                  </li>
                );
              }),
            )}
          </ul>
        </div>
      </section>
      <section className="pb-10 lg:pb-14">
        <div className="container-page">
          <div className="rounded-[var(--radius-card)] bg-surface p-7 ring-1 ring-line lg:p-9">
            <h2 className="text-title font-semibold text-ink">
              {t("iPhone reparatie voor alle steden en dorpen rond Den Bosch", "iPhone repair for every town and village around Den Bosch")}
            </h2>
            <p className="mt-4 leading-relaxed text-ink-soft">
              {t(
                "Woon je in een van deze plaatsen? Je iPhone of andere telefoon laat je op afspraak repareren aan de Ploossche Hof in Den Bosch. Opsturen kan ook.",
                "Do you live in one of these places? Have your iPhone or other phone repaired by appointment at Ploossche Hof in Den Bosch. Sending it in is possible too.",
              )}
            </p>
            {nearbyPlaces.map((ring) => (
              <div key={ring.max} className="mt-6">
                <h3 className="font-semibold text-ink">{t(`Tot ongeveer ${ring.max} km hemelsbreed`, `Within about ${ring.max} km as the crow flies`)}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{ring.places.filter((p) => !own.has(p)).join(", ")}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Location />
      <FinalCta />
    </>
  );
}
