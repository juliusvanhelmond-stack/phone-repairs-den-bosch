import { ContentIcon } from "@/components/repairs/icon";
import { claims, localizeClaim } from "@/lib/catalog";
import { getI18n } from "@/lib/i18n-server";
import { GoogleReviews } from "@/components/contact/reviews-link";
import { KiyohReviews } from "@/components/contact/kiyoh-reviews";

/** `quick`: false leaves out the "within 30 minutes" claim, which holds for phones only. */
export async function Trust({ quick = true }: { quick?: boolean }) {
  const { locale, t } = await getI18n();
  return (
    <section className="overflow-clip bg-night py-10 text-white lg:py-14">
      <div className="container-page">
        <div className="max-w-5xl py-8 text-headline font-semibold text-balance max-md:pb-14 lg:py-16">
          <p className="eyebrow mb-4 tracking-normal text-white">{t("Waarom Phone Repairs", "Why Phone Repairs")}</p>
          {/* The one heading with a full stop: it is a sentence, with another one below it (Martijn, 2027-01-01). */}
          <h2>{t("Je kijkt gewoon mee hoe ik je toestel repareer.", "You can simply watch me repair your device.")}</h2>
          <p className="mt-3 text-title">
            {t("Persoonlijke service, technisch vakmanschap en een transparante werkwijze, die je zelden nog ziet.", "Personal service, technical craftsmanship and a transparent way of working that you rarely see anymore.")}
          </p>
        </div>
        {/* On phones the benefits sit in the hero (client request 2026-12-07); there only the reviews follow. */}
        <ul className="mt-6 grid gap-x-14 border-t border-white/15 max-md:hidden md:grid-cols-2">
          {claims.filter((c) => quick || c.id !== "dertig-minuten").map((claim) => localizeClaim(claim, locale)).map((c) => (
            <li key={c.id} className="grid grid-cols-[1.5rem_1fr] content-start gap-x-5 border-b border-white/15 py-5">
              <ContentIcon name={c.icon} className="mt-0.5 size-6 text-accent-light" />
              <h3 className="text-base font-semibold tracking-tight">{c.title}</h3>
              {/* Each sentence on its own line (Martijn, 2027-01-01). */}
              <p className="col-start-2 mt-1 leading-relaxed text-neutral-300">
                {c.body.split(/(?<=[.!?]) /).map((sentence) => (
                  <span key={sentence} className="block">{sentence} </span>
                ))}
              </p>
            </li>
          ))}
        </ul>
        <GoogleReviews className="mt-14 max-md:mt-0" />
        <KiyohReviews className="mt-3" />
        {/* The "Wat klanten zeggen" banner was dropped from the homepage (client request 2026-12-08). */}
      </div>
    </section>
  );
}
