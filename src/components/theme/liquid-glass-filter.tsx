/** Alpha profile of the lens edge: strongest at the rim, fading out like a convex bezel. */
const FALLOFF = [1, 0.5625, 0.25, 0.0625, 0];

function edge(id: string, color: string, [x1, y1, x2, y2]: number[]) {
  const stops = FALLOFF.map((a, i) => `<stop offset='${i / 4}' stop-color='${color}' stop-opacity='${a}'/>`).join("");
  return `<linearGradient id='${id}' x1='${x1}' y1='${y1}' x2='${x2}' y2='${y2}'>${stops}</linearGradient>`;
}

/** Displacement map: neutral grey in the middle, the four edges pull the backdrop inward like a lens. */
const LENS_MAP =
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><defs>" +
  edge("l", "rgb(225,128,128)", [0, 0, 1, 0]) +
  edge("r", "rgb(31,128,128)", [1, 0, 0, 0]) +
  edge("t", "rgb(128,225,128)", [0, 0, 0, 1]) +
  edge("b", "rgb(128,31,128)", [0, 1, 0, 0]) +
  "</defs><rect width='100' height='100' fill='rgb(128,128,128)'/>" +
  "<rect width='16' height='100' fill='url(#l)'/><rect x='84' width='16' height='100' fill='url(#r)'/>" +
  "<rect width='100' height='36' fill='url(#t)'/><rect y='64' width='100' height='36' fill='url(#b)'/></svg>";

/** One channel of the backdrop, displaced by its own amount: red bends least, blue most (chromatic dispersion). */
function Channel({ scale, matrix, result }: { scale: number; matrix: string; result: string }) {
  return (
    <>
      <feDisplacementMap in="SourceGraphic" in2="m" scale={scale} xChannelSelector="R" yChannelSelector="G" />
      <feColorMatrix type="matrix" values={matrix} result={result} />
    </>
  );
}

/**
 * Shared SVG filter behind the .liquid-glass utilities (client request 2026-12-18). Chromium applies it through
 * backdrop-filter: url(#liquid-glass); Safari and Firefox ignore it and keep blur + saturation + rim.
 * shortcut: the lens edge is a fixed percentage of the element, so very large panels get a wide bezel; keep it on small and medium surfaces.
 */
export function LiquidGlassFilter() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <filter id="liquid-glass" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feImage href={`data:image/svg+xml,${encodeURIComponent(LENS_MAP)}`} preserveAspectRatio="none" result="m" />
        <Channel scale={26} matrix="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r" />
        <Channel scale={32} matrix="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="g" />
        <Channel scale={38} matrix="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="b" />
        <feBlend in="r" in2="g" mode="screen" result="rg" />
        <feBlend in="rg" in2="b" mode="screen" />
      </filter>
    </svg>
  );
}
