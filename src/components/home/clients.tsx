import clientsJson from "@/data/clients.json";
import { smallLogo } from "@/lib/small-logo";
import { Marquee } from "@/components/home/marquee";
import { BrandLogo } from "@/components/devices/brand-logo";
import { BrandMark } from "@/components/devices/brand-mark";
import { BRAND_MARKS } from "@/components/devices/brand-marks";
import { Link } from "@/components/i18n/link";
import { brandLabel, brandPath, brands, linePath } from "@/lib/catalog";
import { getI18n } from "@/lib/i18n-server";

/**
 * "Wij repareren o.a. voor:" logo carousel of the current homepage (logos and order as there).
 * A CSS marquee; with reduced motion a still row that scrolls sideways. The HTML holds each row once, `Marquee` adds
 * the copies that make it endless (Martijn, 2026-12-30: a lighter homepage).
 */
/** Height in the band: 28 px, a very wide wordmark smaller, Google's Pixel logo a little larger (client, 2026-12-18). */
const BAND_HEIGHT: Record<string, number> = { samsung: 24.6, google: 32 };

export async function Clients() {
  const { t } = await getI18n();
  const clients = clientsJson.clients;
  if (!clients.length) return null;
  const list = (
    <ul className="flex shrink-0 items-center gap-4 pr-4 motion-reduce:pl-4">
      {clients.map((c) => (
        <li
          key={c.src}
          className="tone-light grid h-24 w-48 shrink-0 place-items-center rounded-2xl bg-white px-4 py-3 ring-1 ring-line"
        >
          {/* Small WebP made at build time (scripts/content/web-images.ts), drawn for sharp screens. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            srcSet={`${encodeURI(smallLogo(c.src))} 2x`}
            alt={c.name}
            width={192}
            height={Math.round((192 * c.height) / c.width)}
            loading="lazy"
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
            href: linePath(apple.id, c),
          })),
      ]
    : [];
  const step = Math.ceil(others.length / Math.max(appleLines.length, 1));
  const bandBrands = others.flatMap((b, i) =>
    i % step === 0 && appleLines[i / step] ? [appleLines[i / step], b] : [b],
  );
  const brandList = (
    <ul className="flex shrink-0 items-center motion-reduce:pl-4">
      {bandBrands.map((b) => (
        <li key={b.key} className="shrink-0">
          <Link href={b.href} className="flex h-20 items-center gap-2.5 px-8 text-title font-semibold tracking-tight text-white">
            <BrandLogo brandId={b.id} name={b.name} height={BAND_HEIGHT[b.id] ?? 28}>
              <BrandMark brandId={b.id} className="size-7" />
              <span className={BRAND_MARKS[b.id] ? "" : "text-title font-bold tracking-wide uppercase"}>{b.name}</span>
            </BrandLogo>
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <>
      <section className="py-10 lg:py-14" aria-labelledby="klanten-titel">
        <h2
          id="klanten-titel"
          className="container-page text-center text-sm font-semibold tracking-wide text-muted uppercase"
        >
          {t("Ik repareer o.a. voor:", "Among others, I repair for:")}
        </h2>
        <Marquee />
        {/* With reduced motion (e.g. an iPad with "Reduce motion" on) the row stays still and can be swiped sideways. */}
        <div
          className="marquee mt-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)] motion-reduce:scroll-px-12 motion-reduce:overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-labelledby="klanten-titel"
        >
          <div className="marquee-track flex w-max">
            {list}
          </div>
        </div>
      </section>
      {/* Brands we repair: white marks on a dark band, running the other way. */}
      <section
        className="tone-dark border-y border-white/10 bg-night"
        aria-label={t("Merken die ik repareer", "Brands I repair")}
      >
        <div
          className="marquee overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)] motion-reduce:scroll-px-12 motion-reduce:overflow-x-auto"
          tabIndex={0}
        >
          <div className="marquee-track marquee-reverse flex w-max">
            {brandList}
          </div>
        </div>
      </section>
    </>
  );
}
