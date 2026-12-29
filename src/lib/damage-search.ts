/**
 * Water damage and motherboard words in the search bar: they show the repair pages and blogs about it
 * (client request 2026-12-24). Words left over ("iphone 13") still search for a device.
 */
export type DamageLink = { path: string; kind: "page" | "blog"; nl: string; en: string };

const WATER_PAGE: DamageLink = { path: "/waterschade-reparatie-phone-repairs", kind: "page", nl: "Waterschade reparatie", en: "Water damage repair" };
const BOARD_PAGE: DamageLink = { path: "/moederbord-reparatie-den-bosch", kind: "page", nl: "Moederbord reparatie", en: "Motherboard repair" };
const DATA_BLOG: DamageLink = { path: "/blog-post/data-van-je-kapotte-telefoon-halen", kind: "blog", nl: "Data van je kapotte telefoon halen?", en: "Getting data off your broken phone?" };
const WATERPROOF_BLOG: DamageLink = { path: "/blog-post/waterdichtheid-telefoons", kind: "blog", nl: "Waterdichtheid telefoons", en: "Waterproof phones" };

// Long words also match what is being typed, what follows them ("moederbordreparatie") and small typos.
const WATER = ["water", "waterschade", "waterdamage", "waterdicht", "waterproof", "vocht", "vochtschade", "vochtig", "corrosie", "corrosion", "oxidatie", "liquid", "moisture", "zwembad", "douche", "toilet", "koffie", "regen", "shower", "soaked", "drowned", "submerged", "coffee", "seawater", "zeewater", "vloeistof", "gemorst", "spilled", "spillage", "humidity", "corroded", "condens"];
const BOARD = ["moederbord", "moerbord", "motherboard", "mainboard", "logicboard", "moederboard", "motherbord", "printplaat", "board", "soldeer", "solderen", "microsolderen", "soldering", "microsoldering", "mainbord", "moederbrod", "hoofdprint"];
// Short words only as a whole word, so model names never match by accident.
const WATER_EXACT = ["nat", "natte", "wet", "zee", "bier", "wc", "damp", "sea", "rain", "beer", "pool", "vogt", "watr", "wader", "waterig", "plee", "spill", "rust"];
const BOARD_EXACT = ["chip", "pcb", "bord", "print"];
const FILLER = new Set(["in", "het", "de", "een", "op", "van", "mijn", "is", "gevallen", "geworden", "schade", "reparatie", "repareren", "kapot", "telefoon", "my", "the", "damage", "damaged", "repair", "phone", "got", "dropped", "logic", "fell", "into", "circuit", "micro", "with", "met", "ik", "heb", "over", "i", "it"]);

/** At most `max` wrong, missing, extra or swapped letters. */
function near(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  const rows = [Array.from({ length: b.length + 1 }, (_, j) => j)];
  for (let i = 1; i <= a.length; i++) {
    rows.push([i]);
    for (let j = 1; j <= b.length; j++) {
      let d = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, rows[i - 2][j - 2] + 1);
      rows[i].push(d);
    }
  }
  return rows[a.length][b.length] <= max;
}

/** Whole short words, or long words by their start, their longer forms ("schermreparatie") and small typos. */
export const matchesWord = (word: string, long: string[], exact: string[]) =>
  exact.includes(word) ||
  (word.length >= 4 && long.some((k) => k.startsWith(word) || (k.length >= 5 && word.startsWith(k)) || (word.length >= 5 && k.length >= 5 && near(word, k, word.length >= 9 ? 2 : 1))));

export function damageSearch(query: string): { links: DamageLink[]; rest: string } {
  const words = query.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").split(/[^a-z0-9]+/).filter(Boolean);
  let water = false;
  let board = false;
  const used = new Set<number>();
  words.forEach((word, i) => {
    // "water schade", "moeder bord" and "logic board" also count as one word.
    const pair = i + 1 < words.length ? word + words[i + 1] : "";
    for (const [w, indexes] of [[word, [i]], [pair, [i, i + 1]]] as const) {
      if (!w) continue;
      const isBoard = matchesWord(w, BOARD, BOARD_EXACT);
      const isWater = !isBoard && matchesWord(w, WATER, WATER_EXACT);
      if (!isBoard && !isWater) continue;
      // A pair only counts when neither half already did, so "iphone water" keeps "iphone".
      if (indexes.length === 2 && indexes.some((n) => matchesWord(words[n], [...WATER, ...BOARD], [...WATER_EXACT, ...BOARD_EXACT]))) continue;
      board ||= isBoard;
      water ||= isWater;
      indexes.forEach((n) => used.add(n));
    }
  });
  if (!water && !board) return { links: [], rest: query };
  const pages = water ? [WATER_PAGE, BOARD_PAGE] : [BOARD_PAGE, WATER_PAGE];
  const blogs = water ? [DATA_BLOG, WATERPROOF_BLOG] : [DATA_BLOG];
  return { links: [...pages, ...blogs], rest: words.filter((w, i) => !used.has(i) && !FILLER.has(w)).join(" ") };
}
