import { normalizeSearch } from "@/lib/utils";

/** What the model search needs to know about a device. */
export type SearchableDevice = {
  id: string;
  name: string;
  aliases: string[];
  brandId: string;
  categoryId: string;
  /** Series in the menu ("iPhone 13", "Galaxy S", "Pixel Pro Fold"); part of the generation. */
  series: string;
  /** Brand name and the name shown for it (Apple: iPhone/iPad/MacBook). */
  brandNames: string[];
};

const words = (value: string) => normalizeSearch(value).split(" ").filter(Boolean);

/** Misspellings of "iPhone", the shop's own list (client request 2026-12-13); "i phone" and "ai-foon" too. */
const IPHONE_TYPOS =
  "iphone iphon iphoon iphoen ipone ipon iphne iphn iphoe ihpone iphnone ipohne iphome iphonne iphhone iphnoe iphine iphane iph0ne " +
  "iphoney iphonr iphonw iphond iphonf iphobe iphomee ipjone ipgone ipyone iphpne iphkne iphno " +
  "ifon ifone ifoon aifon aifone aifoon aiphone aaifon aaifone aaifoon aaiphone";
const IPHONE_TYPO = new RegExp(`\\b(?:(?:aai|ai|i)[\\s-]+(?:phone|fone|foon)|${IPHONE_TYPOS.replaceAll(" ", "|")})(?![a-z])`, "gi");
export const fixSpelling = (query: string) => query.replace(IPHONE_TYPO, "iphone ").trim();

/**
 * The ways a visitor writes the model numbers in an alias: without dashes, without the letters in front ("a2161" →
 * 2161) or before the dash ("XQ-CT54" → ct54), and for Samsung also s721b and sm721b (letter skipped).
 */
function codeForms(alias: string): string[] {
  // One alias can hold several numbers and a name: "iPhone 11 Pro (A2160, A2215 en A2217)".
  const codes = alias.toLowerCase().split(/[\s,()/]+/).filter((c) => /\d/.test(c) && /[a-z]/.test(c) && c.length >= 4);
  return codes.flatMap((code) => {
    const compact = code.replace(/[^a-z0-9]/g, "");
    const forms = [compact, compact.replace(/^[a-z]+/, "")];
    if (code.includes("-")) forms.push(code.slice(code.indexOf("-") + 1).replace(/[^a-z0-9]/g, ""));
    // Samsung: "SM-S721B", also stored without "SM-" ("G981F").
    const samsung = /^sm-?([a-z]?)(\d{3}[a-z0-9]*)$/.exec(code) ?? /^([a-z])(\d{3}[a-z]{1,2})$/.exec(code);
    if (samsung) {
      const [, letter, rest] = samsung;
      forms.push(`sm${letter}${rest}`, `${letter}${rest}`, `sm${rest}`, rest);
    }
    return forms.filter((form) => form.length >= 4);
  });
}

/**
 * True when the query is (the start of) one of the model numbers, ignoring capitals, dashes and spaces, with or
 * without the last letter (client request 2026-12-13, all brands). Short input ("s24") and years are left to the
 * name search.
 */
export function matchesModelNumber(query: string, aliases: string[], brandNames: string[] = []): boolean {
  const brandWords = new Set(brandNames.flatMap(words));
  // Printed behind model numbers but not stored: "/DS" (Samsung dual SIM) and "-3" (Motorola variant).
  const codes = [query, query.replace(/-\d{1,2}\b/, "")].map((q) =>
    words(q.replace(/\/ds\b/i, ""))
      .filter((term) => !brandWords.has(term))
      .join(""),
  );
  const forms = aliases.flatMap(codeForms);
  return codes.some(
    (code) =>
      code.length >= 4 &&
      /\d{2}/.test(code) &&
      !/^(19|20)\d\d$/.test(code) &&
      forms.some((form) => form.startsWith(code) || (/\d$/.test(form) && code.slice(0, -1) === form && /[a-z]$/.test(code))),
  );
}

/** True when the terms start consecutive words of `hay`, each as a prefix ("iphone 13 m" → iPhone 13 mini). */
function matchesInOrder(terms: string[], hay: string[]): boolean {
  if (!terms.length) return true;
  for (let start = 0; start + terms.length <= hay.length; start++) {
    if (terms.every((term, i) => hay[start + i].startsWith(term))) return true;
  }
  return false;
}

/**
 * Client request 2026-12-07: the words typed must follow each other in the model name, so "iPhone 13 m" finds the
 * iPhone 13 mini and not the 13 Pro Max ("m" of "Max"). Terms only match from the start of a word, so "iPhone 16"
 * never matches the model number A2161 of an iPhone 11 (client report 2026-10-19). Brand words ("samsung",
 * "apple") may be typed before the model name.
 */
export function matchesDevice(query: string, device: SearchableDevice, withAliases = true): boolean {
  const terms = words(query);
  if (!terms.length) return true;
  const brandWords = new Set(device.brandNames.flatMap(words));
  const names = [device.name, ...(withAliases ? device.aliases : [])].map(words);
  const candidates = names.flatMap((n) => device.brandNames.map((b) => [...words(b), ...n]).concat([n]));
  if (candidates.some((hay) => matchesInOrder(terms, hay))) return true;
  if (withAliases && matchesModelNumber(query, device.aliases, device.brandNames)) return true;
  // "samsung s25": drop complete brand words typed in front of the model name.
  let i = 0;
  while (i < terms.length - 1 && brandWords.has(terms[i])) i++;
  return i > 0 && names.some((hay) => matchesInOrder(terms.slice(i), hay));
}

/**
 * The generation of a model: its name up to the first word with a digit ("Galaxy S25 Ultra" → "galaxy s25").
 * Screen sizes are skipped, so "iPad Air 11 inch 2026 M4" and "iPad Air 13 inch 2026 M4" share "ipad air 2026".
 */
export function generationOf(name: string): string {
  const w = words(name);
  const out: string[] = [];
  for (let i = 0; i < w.length; i++) {
    // "11 inch", and "12,9 inch" (normalized to "12 9 inch").
    if (/^\d+$/.test(w[i]) && w[i + 1] === "inch") {
      i++;
      continue;
    }
    if (/^\d+$/.test(w[i]) && /^\d+$/.test(w[i + 1] ?? "") && w[i + 2] === "inch") {
      i += 2;
      continue;
    }
    out.push(w[i]);
    if (/\d/.test(w[i])) break;
  }
  return out.join(" ");
}

/**
 * Best sellers in the Netherlands first (client request 2026-12-13). Brands follow Statcounter's Dutch mobile market
 * share of 2026, with Apple on top as the client asked. There are no public sales figures per model, so within a
 * brand the popular series lead and newer generations come before older ones.
 */
const CATEGORY_ORDER = ["smartphone", "tablet", "laptop", "console"];
const BRAND_ORDER = ["apple", "samsung", "xiaomi", "poco", "redmi", "oppo", "google", "motorola", "oneplus"];
/** Series not listed come after the listed ones, in menu order; the foldable iPhone comes last of all. */
const SERIES_ORDER = ["Galaxy S", "Galaxy A", "Galaxy Z Flip", "Galaxy Z Fold"];

const rankIn = (order: string[], value: string) => (order.includes(value) ? order.indexOf(value) : order.length);
const popularity = (d: SearchableDevice) => [
  rankIn(CATEGORY_ORDER, d.categoryId),
  rankIn(BRAND_ORDER, d.brandId),
  d.series === "iPhone Duo" ? SERIES_ORDER.length + 1 : rankIn(SERIES_ORDER, d.series),
];

/**
 * Orders search results (client request 2026-12-07). `devices` come in menu order (newest generation first, most
 * expensive model first). Phones come before tablets, laptops and consoles, then by popularity (above);
 * generations of the same brand and series keep the menu order; within a generation the base model comes first ("iPhone 13"
 * before "iPhone 13 mini"), then the others from cheapest to most expensive: the menu order reversed. A model whose
 * name the visitor typed in full goes to the top; models found only through another name (alias) go last.
 */
export function rankDevices<T extends SearchableDevice>(devices: T[], query: string): T[] {
  const q = words(query).join(" ");
  const generationRank = new Map<string, number>();
  const gen = (d: T) => `${d.series}|${generationOf(d.name)}`;
  devices.forEach((d) => {
    const g = gen(d);
    if (!generationRank.has(g)) generationRank.set(g, generationRank.size);
  });
  const position = new Map(devices.map((d, i) => [d.id, i]));
  const exact = (d: T) => {
    const n = words(d.name).join(" ");
    return q.length > 0 && d.brandNames.some((b) => [n, `${words(b).join(" ")} ${n}`].includes(q));
  };
  const isBase = (d: T) => words(d.name).join(" ") === generationOf(d.name);
  // Client request 2026-12-13: "s" or "a5" means the Galaxy series, ahead of "SE", "Air", "Apple" and model numbers.
  const terms = words(query);
  const galaxy = (d: T) => {
    const w = words(d.name);
    const rest = w.slice(w.indexOf("galaxy") + 1);
    return d.categoryId === "smartphone" && w.includes("galaxy") && terms.every((t, i) => rest[i]?.startsWith(t));
  };
  const byName = new Map(devices.map((d) => [d.id, matchesDevice(query, d, false)]));
  return [...devices].sort((a, b) => {
    const ea = exact(a) ? 0 : 1;
    const eb = exact(b) ? 0 : 1;
    if (ea !== eb) return ea - eb;
    const sa = galaxy(a) ? 0 : 1;
    const sb = galaxy(b) ? 0 : 1;
    if (terms.length && sa !== sb) return sa - sb;
    const na = byName.get(a.id) ? 0 : 1;
    const nb = byName.get(b.id) ? 0 : 1;
    if (na !== nb) return na - nb;
    const pa = popularity(a);
    const pb = popularity(b);
    const differs = pa.findIndex((rank, i) => rank !== pb[i]);
    if (differs >= 0) return pa[differs] - pb[differs];
    const ga = generationRank.get(gen(a))!;
    const gb = generationRank.get(gen(b))!;
    if (ga !== gb) return ga - gb;
    const ba = isBase(a) ? 0 : 1;
    const bb = isBase(b) ? 0 : 1;
    if (ba !== bb) return ba - bb;
    return position.get(b.id)! - position.get(a.id)!;
  });
}

/** Matching devices for a query, ranked. */
export function searchDevices<T extends SearchableDevice>(devices: T[], query: string): T[] {
  const fixed = fixSpelling(query);
  return rankDevices(
    devices.filter((d) => matchesDevice(fixed, d)),
    fixed,
  );
}
