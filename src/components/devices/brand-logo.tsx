import type { ReactNode } from "react";

/** The client's own wordmark artwork in public/brand (black, transparent): width / height. /brand is cached for a year, so replaced files carry -v2. */
const BRAND_LOGOS: Record<string, { file: string; ratio: number }> = {
  samsung: { file: "samsung-logo.png", ratio: 6.51 },
  google: { file: "pixel-logo-v2.png", ratio: 2.73 },
  vivo: { file: "vivo-logo-v2.png", ratio: 3.74 },
  asus: { file: "asus-logo-v2.png", ratio: 4.64 },
  realme: { file: "realme-logo-v2.png", ratio: 4.4 },
  honor: { file: "honor-logo.png", ratio: 5.2 },
  poco: { file: "poco-logo-v2.png", ratio: 3.19 },
  nokia: { file: "nokia-logo.png", ratio: 4.42 },
  sony: { file: "sony-logo.png", ratio: 5.56 },
  oppo: { file: "oppo-logo-v2.png", ratio: 4.02 },
  lenovo: { file: "lenovo-logo.png", ratio: 3 },
};

/**
 * The brand's wordmark in the surrounding text colour (a CSS mask, so black in the light theme, white in the dark theme,
 * white on a green hover), or `children` when the brand has no wordmark image. `height` is in px.
 */
export function BrandLogo({
  brandId,
  name,
  height,
  children,
}: {
  brandId: string;
  name: string;
  height: number;
  children: ReactNode;
}) {
  const logo = BRAND_LOGOS[brandId];
  if (!logo) return <>{children}</>;
  const mask = `url(/brand/${logo.file})`;
  return (
    <span
      role="img"
      aria-label={name}
      className="inline-block min-w-0 bg-current"
      style={{
        height,
        width: Math.round(height * logo.ratio),
        maxWidth: "100%", // a wide wordmark shrinks to fit its button instead of overflowing
        WebkitMask: `${mask} center / contain no-repeat`,
        mask: `${mask} center / contain no-repeat`,
      }}
    />
  );
}
