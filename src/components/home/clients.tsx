import Image from "next/image";
import clientsJson from "@/data/clients.json";
import { MarqueeSpeed } from "@/components/home/marquee-speed";
import { BrandMark } from "@/components/devices/brand-mark";
import { BRAND_MARKS } from "@/components/devices/brand-marks";
import { Link } from "@/components/i18n/link";
import { brandPath, brands } from "@/lib/catalog";
import { getI18n } from "@/lib/i18n-server";

/**
 * "Wij repareren o.a. voor:" logo carousel of the current homepage (logos and order as there).
 * A CSS marquee; with reduced motion a still row that scrolls sideways.
 */
/** The client's own brand artwork in public/brand (same files as the finder), shown white on the dark band. */
/** Width at the 28 px height, so the browser reserves the space (no unsized images). */
const BRAND_IMAGES: Record<string, number> = { samsung: 182, vivo: 106, asus: 132, honor: 146, poco: 94, nokia: 124, google: 28, sony: 156 };

export async function Clients() {
  const { t } = await getI18n();
  const clients = clientsJson.clients;
  if (!clients.length) return null;
  const list = (hidden: boolean) => (
    <ul
      className={`flex shrink-0 items-center gap-4 pr-4 motion-reduce:pl-4 ${hidden ? "motion-reduce:hidden" : ""}`}
      aria-hidden={hidden || undefined}
    >
      {clients.map((c) => (
        <li
          key={c.src}
          className="tone-light grid h-24 w-48 shrink-0 place-items-center rounded-2xl bg-white px-4 py-3 ring-1 ring-line"
        >
          <Image
            src={c.src}
            alt={hidden ? "" : c.name}
            width={c.width}
            height={c.height}
            sizes="192px"
            loading="lazy"
            fetchPriority="low"
            decoding="async"
            draggable={false}
            className="h-auto max-h-16 w-auto max-w-full object-contain"
          />
        </li>
      ))}
    </ul>
  );
  const brandList = (hidden: boolean) => (
    <ul
      className="flex shrink-0 items-center pr-0 motion-reduce:pl-4"
      aria-hidden={hidden || undefined}
    >
      {/* Twice per copy so one copy is wider than a large screen. */}
      {[...brands, ...brands].map((b, i) => (
        <li key={`${b.id}-${i}`} className="shrink-0">
          <Link
            href={brandPath(b.id)}
            tabIndex={hidden ? -1 : undefined}
            className="flex h-20 items-center gap-2.5 px-8 text-xl font-semibold tracking-tight text-white/80 transition-colors hover:text-white"
          >
            {b.id in BRAND_IMAGES ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/brand/${b.id}-logo.png`}
                alt={b.name}
                width={BRAND_IMAGES[b.id]}
                height={28}
                loading="lazy"
                decoding="async"
                className="h-7 w-auto max-w-40 object-contain brightness-0 invert"
                draggable={false}
              />
            ) : (
              <>
                <BrandMark brandId={b.id} className="size-7" />
                <span
                  className={
                    BRAND_MARKS[b.id]
                      ? ""
                      : "text-2xl font-bold tracking-wide uppercase"
                  }
                >
                  {b.name}
                </span>
              </>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <>
      <MarqueeSpeed />
      <section className="py-10 lg:py-14" aria-labelledby="klanten-titel">
        <div className="container-page">
          <h2
            id="klanten-titel"
            className="text-center text-sm font-semibold tracking-wide text-muted uppercase"
          >
            {t("Wij repareren o.a. voor:", "Among others, we repair for:")}
          </h2>
        </div>
        {/* With reduced motion (e.g. an iPad with "Reduce motion" on) the row stays still and can be swiped sideways. */}
        <div
          className="marquee mt-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)] motion-reduce:overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-labelledby="klanten-titel"
        >
          <div className="marquee-track flex w-max">
            {list(false)}
            {list(true)}
          </div>
        </div>
      </section>
      {/* Brands we repair: white marks on a dark band, running the other way. */}
      <section
        className="tone-dark border-y border-white/10 bg-night"
        aria-label={t("Merken die we repareren", "Brands we repair")}
      >
        <h2 className="pt-8 pb-1 text-center text-sm font-semibold tracking-wide text-white uppercase">
          {t(
            "Wij repareren alle gangbare merken",
            "We repair all major brands",
          )}
        </h2>
        <div
          className="marquee overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)] motion-reduce:overflow-x-auto"
          tabIndex={0}
        >
          <div className="marquee-track marquee-reverse flex w-max">
            {brandList(false)}
            {brandList(true)}
          </div>
        </div>
      </section>
    </>
  );
}
