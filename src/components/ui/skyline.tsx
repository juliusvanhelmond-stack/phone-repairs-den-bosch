import { cn } from "@/lib/utils";

/**
 * Fine-line skyline of 's-Hertogenbosch, left → right: gabled houses, De Moriaan,
 * the Drakenfontein, the town hall, Sint-Janskathedraal seen from the south, Jheronimus Bosch Art
 * Center, the water tower and a drawbridge over the Dieze. Drawn after photos of the real
 * buildings. Decorative only.
 */
const BASE = 200;

/** Narrow canal house with a stepped gable and a few windows. */
function stepGable(x: number, w: number, h: number, steps = 3) {
  const top = BASE - h;
  const stepW = w / (steps * 2 + 1);
  const stepH = 8;
  let d = `M${x} ${BASE} V${top}`;
  for (let i = 0; i < steps; i++) d += ` h${stepW} v-${stepH}`;
  d += ` h${stepW}`;
  for (let i = 0; i < steps; i++) d += ` v${stepH} h${stepW}`;
  d += ` V${BASE}`;
  const win: string[] = [];
  const cols = w > 34 ? 3 : 2;
  const gap = w / (cols + 1);
  for (let row = 0; row < Math.floor((h - 26) / 22); row++) {
    for (let c = 1; c <= cols; c++) {
      win.push(`M${x + gap * c - 2.5} ${BASE - 18 - row * 22} h5 v-9 h-5 Z`);
    }
  }
  return [d, ...win].join(" ");
}

/** Bell / neck gable variant for rhythm. */
function bellGable(x: number, w: number, h: number) {
  const top = BASE - h;
  const nw = w * 0.42;
  const nx = x + (w - nw) / 2;
  return [
    `M${x} ${BASE} V${top + 22} Q${x} ${top + 10} ${nx} ${top + 8} V${top} Q${x + w / 2} ${top - 10} ${nx + nw} ${top} V${top + 8} Q${x + w} ${top + 10} ${x + w} ${top + 22} V${BASE}`,
    `M${x + w / 2} ${top + 2} m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0`,
    `M${x + w * 0.3 - 2.5} ${BASE - 18} h5 v-10 h-5 Z M${x + w * 0.7 - 2.5} ${BASE - 18} h5 v-10 h-5 Z`,
    `M${x + w * 0.3 - 2.5} ${BASE - 40} h5 v-10 h-5 Z M${x + w * 0.7 - 2.5} ${BASE - 40} h5 v-10 h-5 Z`,
  ].join(" ");
}

/** Slim gothic spires standing on the line y. */
function pinnacles(xs: number[], y: number, h = 11, w = 3) {
  return xs.map((x) => `M${x - w / 2} ${y} L${x} ${y - h} L${x + w / 2} ${y}`).join(" ");
}

/** Pointed gothic arch around x, standing on y. */
function gothic(x: number, y: number, w: number, h: number) {
  const l = x - w / 2;
  const spring = y - h + w * 0.85;
  return `M${l} ${y} V${spring} Q${l} ${y - h + w * 0.3} ${x} ${y - h} Q${l + w} ${y - h + w * 0.3} ${l + w} ${spring} V${y}`;
}

/** Round arch around x, standing on y. */
function round(x: number, y: number, w: number, h: number) {
  const r = w / 2;
  return `M${x - r} ${y} V${y - h + r} a${r} ${r} 0 0 1 ${w} 0 V${y}`;
}

function rect(x: number, y: number, w: number, h: number) {
  return `M${x} ${y} h${w} v${-h} h${-w} Z`;
}

function circle(x: number, y: number, r: number) {
  return `M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
}

/** Slate cap of a small turret with a ball and spike. */
function cap(x: number, y: number, w: number, h: number) {
  const r = w / 2;
  return `M${x - r} ${y} Q${x - r} ${y - h * 0.8} ${x} ${y - h} Q${x + r} ${y - h * 0.8} ${x + r} ${y} Z M${x} ${y - h} v-5`;
}

function tree(x: number, r: number) {
  const y = BASE - 14 - r;
  return `M${x} ${BASE} V${y + r * 0.2} ${circle(x, y, r)}`;
}

const BAY = 22;
const naveBays = Array.from({ length: 8 }, (_, i) => 472 + i * BAY);
const choirBays = [704, 726];

/** One bay of the cathedral: buttress with spire, flying buttress, clerestory and aisle window. */
function bay(x: number) {
  const c = x + BAY / 2;
  return [
    `M${x} ${BASE} V147 M${x} 158 Q${x + 1} 146 ${x + 6} 140`,
    gothic(c + 2, 162, 9, 23),
    `M${c + 2} 162 V147`,
    gothic(c, 196, 13, 22),
    `M${c} 196 V182`,
  ].join(" ");
}

const paths: string[] = [
  // Houses on the west side
  stepGable(8, 30, 72, 3),
  bellGable(40, 28, 74),

  // Houses towards the Markt
  bellGable(72, 28, 66),
  stepGable(102, 32, 92, 3),
  bellGable(136, 26, 68),

  // De Moriaan: half-timbered house, stepped brick gable, stair turret with its slate cone
  `M165 ${BASE} V148 H186 V${BASE} M163 149 L175.5 131 L186 146 M165 163 H186 M165 178 H186 M170.5 148 V178 M175.5 148 V178 M180.5 148 V178`,
  `M186 148 V138 h5 v-9 h5 v-9 h5 v-9 h13 v9 h5 v9 h3 v5 M229 156 V${BASE}`,
  `${circle(207.5, 118, 2)} ${circle(200, 130, 2)} ${circle(215, 130, 2)} ${gothic(207.5, 156, 10, 20)} M207.5 156 V142 ${rect(194, 178, 27, 13)} M203 178 V165 M212 178 V165 ${round(219, 200, 11, 15)} ${rect(193, 200, 9, 15)}`,
  `M224 134 V150 Q225 155 229 156 M234 134 V150 Q233 155 229 156 M222.5 134 H235.5 L229 110 Z M229 110 V105 M229 140 V145`,

  // Drakenfontein: basin, pedestal, column and the winged dragon on top
  `M247 ${BASE} L250 191 H296 L299 ${BASE} M247 191 H299 M263 191 V182 H283 V191 M266 182 L268 170 H278 L280 182 M265 170 H281`,
  `M270 170 L271 130 M276 170 L275 130 M268 130 H278 L277 126 H269 Z`,
  // body, head and the tail curled round the column
  `M269 126 Q264 118 270 111 Q275 107 277 103 Q279 99 283 98.5 L282 94.5 L287 98 L294 101 L292.5 104 L285 105 Q286 111 282 115 Q278 119 279 126`,
  `M270 122 Q263 124 266 131 Q270 137 279 136 Q283 140 277 145 Q271 147 268 144`,
  // bat wing
  `M272 110 L270 83 L249 82 Q256 89 253 98 Q261 99 260 109 Q266 107 269 112 M270 83 L253 98 M270 83 L260 109`,

  // Town hall: hipped roof with chimneys, pediment on pilasters, clock and bell turret
  `M314 ${BASE} V134 H398 V${BASE} M311 134 H401 M314 172 H398`,
  `M316 134 L327 118 H349 M363 118 H385 L396 134 M331 118 V111 H336 V118 M376 118 V111 H381 V118`,
  `M336 134 L356 121 L376 134 M342 134 V172 M351 139 V172 M361 139 V172 M370 134 V172 M342 139 H370`,
  ...[319, 329, 379, 389].map((x) => `${rect(x, 149, 4.5, 7)} ${rect(x, 168, 4.5, 12)} ${rect(x, 192, 4.5, 13)}`),
  ...[344.5, 353.75, 363].map((x) => `${rect(x, 151, 4.5, 7)} ${rect(x, 168, 4.5, 11)}`),
  `M344 180 L356 174 L368 180 Z ${round(356, 200, 11, 17)} M340 ${BASE} V193 H350 M362 193 H372 V${BASE}`,
  `M350 118 V97 H362 V118 ${circle(356, 106, 4)} M348 97 H364`,
  `M351.5 97 V82 H360.5 V97 ${round(356, 97, 5, 11)} M350 82 H362 M352 82 Q350 76 354.5 73 Q356 71 356 63 M360 82 Q362 76 357.5 73 Q356 71 356 63`,

  // Sint-Janskathedraal: brick west tower with clock, slate spire and open lanterns
  `M430 ${BASE} V86 H472 V${BASE} M428 86 H474 M430 128 H472 M430 152 H472`,
  pinnacles([431, 471], 86, 9),
  ...[439, 451, 463].map((x) => `${gothic(x, 105, 7, 14)} ${gothic(x, 124, 7, 14)}`),
  ...[441, 461].map((x) => `${gothic(x, 146, 6, 12)} ${gothic(x, 170, 6, 12)}`),
  `M437 86 Q442 74 443 60 M465 86 Q460 74 459 60 M441 60 H461 ${circle(451, 79, 5.5)} M451 79 V75.5 M451 79 L453.5 80.5`,
  `M444.5 60 V47 H457.5 V60 M451 60 V50 M443 47 H459 M446.5 47 V33 H455.5 V47 M451 47 V36 M445 33 H457`,
  `M447 33 Q444 27 449 23 Q451 21 451 6 M455 33 Q458 27 453 23 Q451 21 451 6 M451 9 h4 l-1.5 1.5 l1.5 1.5 h-4`,
  // Baptistery turret beside the tower
  `M414 ${BASE} V162 H430 M412 162 L422 138 L430 158 ${gothic(422, 182, 6, 12)}`,

  // Nave: slate roof, parapets with spires, clerestory and aisle
  `M474 132 L480 112 H591 M472 134 H651 M472 170 H651`,
  pinnacles(naveBays.slice(1, 6), 134, 9),
  ...naveBays.map(bay),

  // Crossing tower: domed corner turrets, dome and open lantern
  `M591 134 V84 H599 V134 M637 134 V84 H645 V134 M599 96 H637 ${cap(595, 84, 10, 10)} ${cap(641, 84, 10, 10)}`,
  `${gothic(618, 134, 14, 32)} M618 134 V114 ${circle(618, 110, 3)} M605 134 V96 M631 134 V96`,
  `M601 96 Q603 78 612 74 H624 Q633 78 635 96 M613 74 V58 H623 V74 M618 74 V61 M611 58 H625 M612 58 Q612 49 618 46 Q624 49 624 58 M618 46 V34 M615 38 H621`,

  // South transept: portal, great window, gallery and the gable full of spires
  `M651 ${BASE} V112 H659 V${BASE} M693 ${BASE} V112 H701 V${BASE} M651 150 H659 M693 150 H701 M659 132 H693 M659 126 H693`,
  pinnacles([655, 697], 112, 14, 6),
  `M664 126 V132 M669 126 V132 M676 126 V132 M683 126 V132 M688 126 V132 M660 126 L676 92 L692 126 ${gothic(676, 122, 8, 16)}`,
  pinnacles([664, 688], 117, 12, 2.4),
  pinnacles([670, 682], 104, 12, 2.4),
  pinnacles([676], 92, 13, 2.4),
  `${gothic(676, 174, 26, 38)} ${circle(676, 150, 5)} M670 174 V158 M676 174 V157 M682 174 V158`,
  `${gothic(676, 200, 20, 23)} ${gothic(676, 200, 11, 16)}`,

  // Choir with apse and radiating chapels
  `M701 112 H752 L766 134 M701 134 H768 V170 M701 170 H784 V${BASE} M748 170 V${BASE} M766 170 V${BASE}`,
  ...choirBays.map(bay),
  `${gothic(758, 162, 9, 24)} M758 162 V146 ${gothic(757, 196, 10, 20)} ${gothic(775, 196, 10, 20)}`,
  pinnacles([704, 726, 748, 768], 134, 9),
  pinnacles([748, 766, 784], 170, 9),

  // Jheronimus Bosch Art Center (Sint-Jacobskerk): gabled front, rose window, square tower
  `M798 ${BASE} V160 H804 L822 141 L840 160 H846 M804 160 V${BASE} M840 160 V${BASE} M829 148 V138 H846 M827 138 L837 123 L846 136`,
  `${circle(822, 157, 5)} ${round(822, 200, 23, 34)} ${round(822, 200, 13, 22)}`,
  `M846 ${BASE} V98 H868 V${BASE} M844 98 H870 L857 76 Z M857 76 V70 M846 122 H868`,
  `${round(851.5, 118, 4, 14)} ${round(857, 118, 4, 14)} ${round(862.5, 118, 4, 14)} M857 134 V142 M857 154 V162 M857 174 V182`,

  // Houses on the east side
  tree(886, 10),
  bellGable(902, 28, 68),
  stepGable(932, 34, 92, 3),
  bellGable(968, 27, 62),

  // Water tower (Hinthamereinde) with its battlements
  `M1002 ${BASE} V118 M1040 ${BASE} V118 M999 118 V108 h6 v4 h3.5 v-4 h6 v4 h3.5 v-4 h6 v4 h3.5 v-4 h6 v4 h3.5 v-4 h6 V118 Z M1002 138 H1040 M1002 162 H1040`,
  `${circle(1021, 128, 3.5)} ${round(1015, 156, 6, 12)} ${round(1027, 156, 6, 12)} ${round(1021, 178, 14, 10)} M1014 178 H1028 ${round(1021, 200, 16, 16)} M1021 200 V184`,

  tree(1056, 10),
  stepGable(1072, 32, 76, 3),

  // Drawbridge over the Dieze
  `M1122 196 H1188 M1138 196 V152 M1143 196 V152 M1135 152 H1146 M1123 146 H1184 V149 H1123 M1114 143 H1123 V152 H1114 Z M1182 149 V196 M1140.5 170 L1182 149`,

  // Dieze: waterline, boat and reflections
  `M0 ${BASE} H1126 V212 M1182 212 V${BASE} H1200 M1132 208 H1150 M1156 212 H1176`,
  `M560 ${BASE + 14} h56 l-6 8 h-44 Z M578 ${BASE + 14} v-6 h18 v6`,
  `M40 ${BASE + 12} h70 M160 ${BASE + 18} h60 M312 ${BASE + 10} h84 M430 ${BASE + 20} h60 M660 ${BASE + 12} h80 M812 ${BASE + 20} h46 M910 ${BASE + 10} h60 M1040 ${BASE + 18} h60`,
];

export function Skyline({ className, title = "Skyline van Den Bosch" }: { className?: string; title?: string }) {
  // Phones show x 243–874 of the drawing: Drakenfontein up to the Art Center (Martijn, 2026-12-30).
  return (
    <div className={cn("overflow-hidden", className)}>
      <svg
        viewBox="0 0 1200 230"
        preserveAspectRatio="xMidYMax meet"
        role="img"
        aria-label={title}
        className="skyline h-auto w-[190%] max-w-none -translate-x-[20.25%] sm:w-full sm:translate-x-0"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.1}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {paths.map((d, i) => (
          <path key={i} d={d} pathLength={1} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
    </div>
  );
}
