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
const BRAND_IMAGES = [
  "samsung",
  "vivo",
  "asus",
  "honor",
  "poco",
  "nokia",
  "google",
  "sony",
];

/** Preview: brand colours (Simple Icons) for marks and text; image logos keep their own colours. */
const BRAND_COLORS: Record<string, string> = {
  apple: "#ffffff", samsung: "#4a6cf7", google: "#4285F4", oppo: "#2ec27e", oneplus: "#F5010C", xiaomi: "#FF6900",
  poco: "#FFD00A", redmi: "#FF6900", motorola: "#E1140A", huawei: "#FF0000", honor: "#00A0E9", nokia: "#5b8def",
  sony: "#ffffff", realme: "#FFC915", asus: "#4aa3ff", vivo: "#6f86ff", nintendo: "#E60012",
};
/** Black wordmark images that would vanish on the dark band. */
const BLACK_IMAGES = ["poco", "sony"];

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
            style={{ color: BRAND_COLORS[b.id] }}
            className="flex h-20 items-center gap-2.5 px-8 text-xl font-semibold tracking-tight"
          >
            {BRAND_IMAGES.includes(b.id) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/brand/${b.id}-logo.png`}
                alt={b.name}
                height={28}
                loading="lazy"
                decoding="async"
                className={`h-7 w-auto max-w-40 object-contain ${BLACK_IMAGES.includes(b.id) ? "brightness-0 invert" : ""}`}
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
      <section
        className="py-10 [contain-intrinsic-size:auto_14rem] [content-visibility:auto] lg:py-14"
        aria-labelledby="klanten-titel"
      >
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
      <h2 className="pb-6 text-center text-sm font-semibold tracking-wide text-muted uppercase">
        {t("Wij repareren alle gangbare merken", "We repair all major brands")}
      </h2>
      <section
        className="tone-dark border-y border-white/10 bg-night [contain-intrinsic-size:auto_5rem] [content-visibility:auto]"
        aria-label={t("Merken die we repareren", "Brands we repair")}
      >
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
