import Image, { type StaticImageData } from "next/image";
import soldering from "@/assets/photos/martijn-soldering.jpg";
import { ContentIcon } from "@/components/repairs/icon";
import { claims, localizeClaim } from "@/lib/catalog";
import { getI18n } from "@/lib/i18n-server";
import { GoogleReviews } from "@/components/contact/reviews-link";
import { KiyohReviews } from "@/components/contact/kiyoh-reviews";

/**
 * `quick`: false leaves out the "within 30 minutes" claim, which holds for phones only.
 * `photo`: for a page that already shows the soldering photo.
 */
export async function Trust({ quick = true, photo = soldering }: { quick?: boolean; photo?: StaticImageData }) {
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
        <div className="mt-6 grid gap-x-12 gap-y-10 max-md:hidden min-[900px]:grid-cols-[5fr_7fr] lg:gap-x-16">
          {/* Photo beside the list, above it on narrow tablets (proposal 1, chosen by Martijn, 2027-01-02). */}
          <figure className="relative aspect-[21/9] overflow-hidden rounded-[var(--radius-panel)] min-[900px]:aspect-auto">
            <Image
              src={photo}
              alt={t("Martijn soldeert onder de microscoop", "Martijn soldering under the microscope")}
              fill
              // The tall crop uses a narrow part of the photo, so it needs far more than the column width.
              sizes="(min-width: 900px) 82rem, 100vw"
              className="object-cover object-[54%_50%]"
            />
          </figure>
          <ul>
            {claims.filter((c) => quick || c.id !== "dertig-minuten").map((claim) => localizeClaim(claim, locale)).map((c) => (
              <li key={c.id} className="grid grid-cols-[2rem_1fr] gap-x-6 border-b border-white/15 py-6 first:pt-2 last:border-b-0 last:pb-2">
                <ContentIcon name={c.icon} className="size-8 text-accent-light" />
                <h3 className="text-title font-semibold">{c.title}</h3>
                {/* Each sentence on its own line (Martijn, 2027-01-01). */}
                <p className="col-start-2 mt-2 leading-relaxed text-pretty text-neutral-300">
                  {c.body.split(/(?<=[.!?]) /).map((sentence) => (
                    <span key={sentence} className="block">{sentence} </span>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <GoogleReviews className="mt-14 max-md:mt-0" />
        <KiyohReviews className="mt-3" />
        {/* The "Wat klanten zeggen" banner was dropped from the homepage (client request 2026-12-08). */}
      </div>
    </section>
  );
}
