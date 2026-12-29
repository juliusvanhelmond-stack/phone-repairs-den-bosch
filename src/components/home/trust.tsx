import { Reveal } from "@/components/motion/reveal";
import { ContentIcon } from "@/components/repairs/icon";
import { SectionHeading } from "@/components/ui/section-heading";
import { claims, localizeClaim } from "@/lib/catalog";
import { getI18n } from "@/lib/i18n-server";
import { TrustindexBadge } from "@/components/contact/trustindex-badge";
import { KiyohReviews } from "@/components/contact/kiyoh-reviews";
import { site } from "@/lib/site";

/** `quick`: false leaves out the "within 30 minutes" claim, which holds for phones only. */
export async function Trust({ quick = true }: { quick?: boolean }) {
  const { locale, t } = await getI18n();
  return (
    <section className="relative isolate overflow-hidden bg-night py-10 text-white lg:py-14">
            <div className="absolute -top-40 left-1/2 -z-10 h-80 w-[48rem] -translate-x-1/2 rounded-full bg-accent/25 blur-[120px]" aria-hidden />
      <div className="container-page">
        {/* On phones the benefits sit in the hero (client request 2026-12-07); only the reviews show here. */}
        <Reveal className="max-md:hidden">
          <SectionHeading
            tone="dark"
            eyebrow={t("Waarom Phone Repairs", "Why Phone Repairs")}
            title={t("Je kijkt gewoon mee hoe ik je toestel repareer", "You can simply watch me repair your device")}
            intro={t("Persoonlijke service, technisch vakmanschap en een transparante werkwijze, die je zelden nog ziet.", "Personal service, technical craftsmanship and a transparent way of working that you rarely see anymore.")}
          />
        </Reveal>
        <ul className="mt-14 grid gap-3 max-md:hidden sm:grid-cols-2 lg:grid-cols-3">
          {claims.filter((c) => quick || c.id !== "dertig-minuten").map((claim) => localizeClaim(claim, locale)).map((c, i) => (
            <li key={c.id} className="smoky-island-dark [--corner-shape:squircle] rounded-[var(--radius-card)] p-7 lg:p-8">
              <Reveal delay={i * 0.04}>
                <ContentIcon name={c.icon} className="size-6 text-accent-light" />
                <h3 className="mt-8 text-lg font-semibold tracking-tight">{c.title}</h3>
                <p className="mt-2 leading-relaxed text-neutral-400">{c.body}</p>
              </Reveal>
            </li>
          ))}
        </ul>
        {site.reviews?.carouselId && (
          // Google reviews as the client's Trustindex widget renders them (asked for on 2026-10-15).
          // In the dark theme the card is dark too (client request 2026-10-29). The widget's own styles cannot be set
          // from here, so its colours are inverted (hue turned back) and photos and logos are inverted again.
          <div className="tone-light mt-3 rounded max-md:mt-0-[var(--radius-card)] bg-white p-4 text-ink sm:p-6 dark:bg-surface">
            <TrustindexBadge
              widgetId={site.reviews.carouselId}
              className="min-h-40 dark:[filter:invert(1)_hue-rotate(180deg)] dark:[&_img]:[filter:invert(1)_hue-rotate(180deg)] dark:[&_.ti-widget-header]:!bg-transparent"
            />
          </div>
        )}
        <KiyohReviews className="mt-3" />
        {/* The "Wat klanten zeggen" banner was dropped from the homepage (client request 2026-12-08). */}
      </div>
    </section>
  );
}
