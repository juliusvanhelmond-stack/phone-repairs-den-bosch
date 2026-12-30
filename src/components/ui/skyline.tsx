import { cn } from "@/lib/utils";

/**
 * Fine-line skyline of 's-Hertogenbosch, left → right: gabled houses, De Moriaan,
 * the Drakenfontein, the town hall, Sint-Janskathedraal seen from the south, the Arrahma
 * mosque, Jheronimus Bosch Art Center, the water tower and a drawbridge over the Dieze. Drawn after photos of the real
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

/** Moorish horseshoe arch around x, standing on y; w is the width between the jambs. */
function horseshoe(x: number, y: number, w: number, h: number) {
  const r = w * 0.6;
  return `M${x - w / 2} ${y} V${y - h + r * 1.55} A${r} ${r} 0 1 1 ${x + w / 2} ${y - h + r * 1.55} V${y} Z`;
}

/** Crescent moon on a finial, open to the right. */
function crescent(x: number, y: number) {
  return `M${x + 1.6} ${y - 3} A3.4 3.4 0 1 0 ${x + 1.6} ${y + 3} A3.3 3.3 0 0 1 ${x + 1.6} ${y - 3}`;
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
  `M247 ${BASE} L250 191 H296 L299 ${BASE} M247 191 H299 M263 191 V182 H283 V191 M266 182 L268 172 H278 L280 182 M265 172 H281`,
  `M269.5 172 L270.4 151 M276.5 172 L275.7 150.5 M270.7 143 L270.8 138 M275.3 140 L275.2 135 M264.5 131 H291.5 L287.5 135 H268 Z`,
  // neck with spikes, chest with scales, front leg
  `M276.2 105.4 C282.6 103.8 286.6 97.4 287 89.4 C287.4 82.2 290.6 78.2 294.6 76.6 M282.2 101.8 L280.6 97 L285 97.4 M286.2 93.8 L283 90.2 L287.1 88.6 M287.4 85.8 L283.8 82.6 L289.4 80.6`,
  `M302.6 87.8 C297 88.6 297 94.2 297.4 99 C297.8 108.6 293 114.2 287.8 119 L287 125.4 L290.6 131 M282.6 131 L282.2 122.2 Q277.8 123.8 275.8 122.2`,
  `M292.2 90.2 Q294.6 91.4 297.2 91 M291.4 96.6 Q294.2 98.2 297.4 97.8 M289.8 102.6 Q293 105 297 104.6 M286.6 107.8 Q289.8 111 294.2 111.4`,
  // head: horns, brow, open jaws with fangs, eye
  `M294.6 76.6 Q286.6 74.2 283.4 67 Q289.8 71.8 296.2 74.6 Q291.4 69.4 291.4 62.2 Q295.4 70.2 301 75.4 Q307.4 76.2 311.4 79 Q313.8 77 315.8 79.4 Q317.4 81.4 315.8 83.8 L312.2 83.4 L311.4 85.8 L309.8 83.4 L303.4 83.8 L310.6 87.8 L311.8 85.8 L313 89 Q309 91.8 302.6 87.8 L301.4 91.4 L299.8 88.2 M300.6 79 L304.2 80.2 Q302.2 81.4 300.6 79`,
  // hind leg, rump and the tail curled round the column
  `M264.2 115.8 C258.6 119.8 258.6 127 262.6 131.8 C266.6 137.4 273 139.8 279.4 139.8 C286.6 139.8 286.6 145.4 280.2 147.8 C273.8 150.2 267.4 147 263.4 148.6 L264.6 144.6 L254.6 148.6 L263.4 153.4 V148.6`,
  `M264.2 123 C265.8 116.6 272.2 115.8 275.4 119.8 C277 123 274.6 125.4 272.2 127 L277.8 131`,
  // bat wings
  `M276.2 105.4 L264.2 76.6 L262.2 71 M264.2 76.6 Q254.6 72.6 245.8 79.8 Q250.6 84.6 248.6 92.6 Q254.6 94.2 253.8 103.8 Q260.2 104.6 264.2 115.8 M264.2 76.6 L248.6 92.6 M264.2 76.6 L253.8 103.8 M264.2 76.6 V115.8`,
  `M278.6 104.2 L275.4 69.4 L275.8 63.8 M275.4 69.4 Q266.6 63.8 255.4 67.8 Q257.8 70.2 257.8 73.8 M275.4 69.4 L266.2 81.4`,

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

  // Arrahma mosque: square Moroccan minaret, two domes with crescents
  `M801 ${BASE} V108 H817 V${BASE} M799 108 V103 h3.2 v3 h2.4 v-3 h3.2 v3 h2.4 v-3 h3.2 v3 h2.4 v-3 h3.2 V108 Z M801 118 H817 M801 150 H817`,
  `M805.5 103 V90 H812.5 V103 M804 90 H814 M805.5 90 Q805.5 83 809 81 Q812.5 83 812.5 90 M809 81 V75 ${horseshoe(809, 100.5, 3, 7)} ${crescent(809, 71.5)}`,
  `M809 121 L814 127.5 L809 134 L804 127.5 Z M809 134 L814 140.5 L809 147 L804 140.5 Z ${horseshoe(809, 170, 6, 12)} ${horseshoe(809, 190, 6, 12)}`,
  `M817 164 H835 M855 164 H872 V${BASE} M817 160 H835 M855 160 H872 V164 M835 ${BASE} V154 H855 V${BASE} M834 154 V150.5 H856 V154 Z`,
  `${horseshoe(845, 200, 12, 28)} ${horseshoe(845, 200, 7, 20)} M838 166 V160 H852 V166`,
  ...[825.8, 863.5].map(
    (x) =>
      `M${x - 6.5} 160 V155 H${x + 6.5} V160 M${x - 6.5} 155 C${x - 10.5} 146 ${x - 5} 139 ${x} 134 C${x + 5} 139 ${x + 10.5} 146 ${x + 6.5} 155 M${x} 134 V129 ${crescent(x, 125.5)} ${horseshoe(x - 4, 190, 5, 14)} ${horseshoe(x + 4, 190, 5, 14)}`,
  ),

  // Jheronimus Bosch Art Center (Sint-Jacobskerk): gabled front, rose window, square tower
  `M886 ${BASE} V160 H892 L910 141 L928 160 H934 M892 160 V${BASE} M928 160 V${BASE} M917 148 V138 H934 M915 138 L925 123 L934 136`,
  `${circle(910, 157, 5)} ${round(910, 200, 23, 34)} ${round(910, 200, 13, 22)}`,
  `M934 ${BASE} V98 H956 V${BASE} M932 98 H958 L945 76 Z M945 76 V70 M934 122 H956`,
  `${round(939.5, 118, 4, 14)} ${round(945, 118, 4, 14)} ${round(950.5, 118, 4, 14)} M945 134 V142 M945 154 V162 M945 174 V182`,

  // House on the east side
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
  // Phones show x 243–874 of the drawing: Drakenfontein up to the mosque (Martijn, 2026-12-30).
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
