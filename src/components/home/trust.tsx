import { Reveal } from "@/components/motion/reveal";
import { ContentIcon } from "@/components/repairs/icon";
import { claims, localizeClaim } from "@/lib/catalog";
import { getI18n } from "@/lib/i18n-server";
import { GoogleReviews } from "@/components/contact/reviews-link";
import { KiyohReviews } from "@/components/contact/kiyoh-reviews";

/** `quick`: false leaves out the "within 30 minutes" claim, which holds for phones only. */
export async function Trust({ quick = true }: { quick?: boolean }) {
  const { locale, t } = await getI18n();
  return (
    <section className="relative isolate overflow-clip bg-night py-10 text-white lg:py-14">
            <div className="absolute -top-40 left-1/2 -z-10 h-80 w-[48rem] -translate-x-1/2 rounded-full bg-accent/25 blur-[120px]" aria-hidden />
      <div className="container-page">
        {/* The sentence lights up while reading (Martijn, 2026-12-30, proposal 3). See .light-up in globals.css. */}
        <div className="light-up max-w-5xl py-8 text-headline font-semibold text-balance max-md:pb-14 lg:py-16">
          <p className="eyebrow mb-4 tracking-normal text-white">{t("Waarom Phone Repairs", "Why Phone Repairs")}</p>
          <h2>
            <span>{t("Je kijkt gewoon mee hoe ik je toestel repareer", "You can simply watch me repair your device")}</span>
          </h2>
          <p className="mt-3">
            <span>{t("Persoonlijke service, technisch vakmanschap en een transparante werkwijze, die je zelden nog ziet.", "Personal service, technical craftsmanship and a transparent way of working that you rarely see anymore.")}</span>
          </p>
        </div>
        {/* On phones the benefits sit in the hero (client request 2026-12-07); there only the reviews follow. */}
        <ul className="mt-6 grid gap-3 max-md:hidden sm:grid-cols-2 lg:grid-cols-3">
          {claims.filter((c) => quick || c.id !== "dertig-minuten").map((claim) => localizeClaim(claim, locale)).map((c, i) => (
            <li key={c.id} className="smoky-island-dark rounded-[var(--radius-card)] p-7 lg:p-8">
              <Reveal delay={i * 0.04}>
                <ContentIcon name={c.icon} className="size-6 text-accent-light" />
                <h3 className="mt-8 text-lg font-semibold tracking-tight">{c.title}</h3>
                <p className="mt-2 leading-relaxed text-neutral-400">{c.body}</p>
              </Reveal>
            </li>
          ))}
        </ul>
        <GoogleReviews className="mt-3 max-md:mt-0" />
        <KiyohReviews className="mt-3" />
        {/* The "Wat klanten zeggen" banner was dropped from the homepage (client request 2026-12-08). */}
      </div>
    </section>
  );
}
