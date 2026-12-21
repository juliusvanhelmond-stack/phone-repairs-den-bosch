import Image from "next/image";
import clientsJson from "@/data/clients.json";
import { MarqueeSpeed } from "@/components/home/marquee-speed";
import { BrandMark } from "@/components/devices/brand-mark";
import { BRAND_MARKS } from "@/components/devices/brand-marks";
import { Link } from "@/components/i18n/link";
import { brandLabel, brandPath, brands } from "@/lib/catalog";
import { getI18n } from "@/lib/i18n-server";

/**
 * "Wij repareren o.a. voor:" logo carousel of the current homepage (logos and order as there).
 * A CSS marquee; with reduced motion a still row that scrolls sideways.
 */
/** The client's own brand artwork in public/brand (same files as the finder), shown white on the dark band. */
/** Width at the 28 px height, so the browser reserves the space (no unsized images). */
const BRAND_IMAGES: Record<string, number> = {
  samsung: 182,
  vivo: 105,
  asus: 130,
  honor: 146,
  poco: 89,
  realme: 123,
  nokia: 124,
  google: 87,
  sony: 156,
  oppo: 112,
  lenovo: 84,
};

/** /brand is cached for a year (immutable): replaced logos get a new file name (-v2) so browsers fetch them. */
const REPLACED_LOGOS = ["poco", "realme", "vivo", "asus", "oppo", "pixel"];
/** Google shows the Pixel logo (client, 2026-12-18). */
function brandLogoSrc(id: string) {
  const name = id === "google" ? "pixel" : id;
  return `/brand/${name}-logo${REPLACED_LOGOS.includes(name) ? "-v2" : ""}.png`;
}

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
  // Apple, iPad and MacBook are spread evenly between the other brands, not placed in a row (client request 2026-12-18).
  const others = brands
    .filter((b) => b.id !== "apple")
    .map((b) => ({ key: b.id, id: b.id, name: b.name, href: brandPath(b.id) }));
  const apple = brands.find((b) => b.id === "apple");
  const appleLines = apple
    ? [
        { key: "apple", id: apple.id, name: "Apple", href: brandPath(apple.id) },
        ...(["smartphone", "tablet", "laptop"] as const)
          .filter((c) => apple.categories.includes(c))
          .map((c) => ({
            key: `apple-${c}`,
            id: apple.id,
            name: brandLabel(apple.id, c),
            href: `${brandPath(apple.id)}#${c}`,
          })),
      ]
    : [];
  const step = Math.ceil(others.length / Math.max(appleLines.length, 1));
  const bandBrands = others.flatMap((b, i) =>
    i % step === 0 && appleLines[i / step] ? [appleLines[i / step], b] : [b],
  );
  const brandList = (hidden: boolean) => (
    <ul
      className="flex shrink-0 items-center pr-0 motion-reduce:pl-4"
      aria-hidden={hidden || undefined}
    >
      {/* Twice per copy so one copy is wider than a large screen. */}
      {[...bandBrands, ...bandBrands].map((b, i) => (
        <li key={`${b.key}-${i}`} className="shrink-0">
          <Link
            href={b.href}
            tabIndex={hidden ? -1 : undefined}
            className="flex h-24 items-center gap-2.5 px-8 text-xl font-semibold tracking-tight text-white"
          >
            {b.id in BRAND_IMAGES ? (
              <Image
                src={brandLogoSrc(b.id)}
                alt={b.name}
                width={BRAND_IMAGES[b.id]}
                height={b.id === "google" ? 32 : 28}
                sizes={`${BRAND_IMAGES[b.id]}px`}
                loading="lazy"
                className={`${b.id === "google" ? "h-8" : "h-7"} w-auto max-w-40 object-contain brightness-0 invert`}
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
      <section className="border-y border-transparent py-10 lg:py-14" aria-labelledby="klanten-titel">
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
        className="tone-dark border-y border-white/10 bg-night py-10 lg:py-14"
        aria-label={t("Merken die we repareren", "Brands we repair")}
      >
        <p className="container-page text-center text-sm font-semibold tracking-wide text-white uppercase">
          {t("Wij repareren o.a.", "Among others, we repair")}
        </p>
        <div
          className="marquee mt-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)] motion-reduce:overflow-x-auto"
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
