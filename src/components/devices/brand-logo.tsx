import type { ReactNode } from "react";

/**
 * The client's own wordmark artwork: width / height. The masks are small copies (96 px high) of the `*-logo*.png` files in public/brand,
 * because the homepage loads them all at once. /brand is cached for a year, so a replaced file needs a new name.
 */
const BRAND_LOGOS: Record<string, { file: string; ratio: number }> = {
  samsung: { file: "samsung-mask.webp", ratio: 6.51 },
  google: { file: "pixel-mask.webp", ratio: 2.73 },
  vivo: { file: "vivo-mask.webp", ratio: 3.74 },
  asus: { file: "asus-mask.webp", ratio: 4.64 },
  realme: { file: "realme-mask.webp", ratio: 4.4 },
  honor: { file: "honor-mask.webp", ratio: 5.2 },
  poco: { file: "poco-mask.webp", ratio: 3.19 },
  nokia: { file: "nokia-mask.webp", ratio: 4.42 },
  sony: { file: "sony-mask.webp", ratio: 5.56 },
  oppo: { file: "oppo-mask.webp", ratio: 4.02 },
  lenovo: { file: "lenovo-mask.webp", ratio: 3 },
};

/** Height in px per wordmark next to 14px text, so that they all look equally large. */
const LOGO_HEIGHT: Record<string, number> = { samsung: 13, google: 22, oppo: 17, poco: 15, honor: 13, nokia: 14, sony: 13, realme: 17, asus: 15, vivo: 17, lenovo: 26 };

/** Equal tile around a `BrandLabel`; the place sets its height and text size. */
export const brandTile =
  "flex items-center justify-center rounded-xl bg-surface px-1 whitespace-nowrap text-ink ring-1 ring-line transition-colors hover:bg-accent hover:text-white hover:ring-accent focus-visible:bg-accent focus-visible:text-white";

/**
 * How a brand looks on every brand button of the site (client request 2026-12-30): its own wordmark, or its symbol
 * with the name (iPhone, OnePlus, …). Redmi carries the Xiaomi symbol. Scales with the text size around it.
 */
export function BrandLabel({ brandId, name, mark }: { brandId: string; name: string; mark?: string | null }) {
  return (
    <span className="inline-flex min-w-0 items-center justify-center gap-[0.35em]">
      <BrandLogo brandId={brandId} name={name} height={LOGO_HEIGHT[brandId] ?? 14} em>
        {mark && (
          <svg viewBox="0 0 24 24" aria-hidden className="size-[1.2em] shrink-0 fill-current">
            <path d={mark} />
          </svg>
        )}
        {name}
      </BrandLogo>
    </span>
  );
}

/**
 * The brand's wordmark in the surrounding text colour (a CSS mask, so black in the light theme, white in the dark theme,
 * white on a green hover), or `children` when the brand has no wordmark image. `height` is in px, with `em` relative to 14px text.
 */
export function BrandLogo({
  brandId,
  name,
  height,
  em,
  children,
}: {
  brandId: string;
  name: string;
  height: number;
  em?: boolean;
  children: ReactNode;
}) {
  const logo = BRAND_LOGOS[brandId];
  if (!logo) return <>{children}</>;
  const size = (px: number) => (em ? `${(px / 14).toFixed(2)}em` : Math.round(px));
  const mask = `url(/brand/${logo.file})`;
  return (
    <span
      className="relative inline-block min-w-0 bg-current"
      style={{
        height: size(height),
        width: size(height * logo.ratio),
        maxWidth: "100%", // a wide wordmark shrinks to fit its button instead of overflowing
        WebkitMask: `${mask} center / contain no-repeat`,
        mask: `${mask} center / contain no-repeat`,
      }}
    >
      {/* Real text, not an aria-label: search engines also read the name in a heading ("Samsung telefoons"). */}
      <span className="sr-only">{name}</span>
    </span>
  );
}
