import { normalizeSearch } from "@/lib/utils";

/** What the model search needs to know about a device. */
export type SearchableDevice = {
  id: string;
  name: string;
  aliases: string[];
  brandId: string;
  categoryId: string;
  /** Series in the menu ("iPhone 13", "Galaxy S", "Google Pixel Pro Fold"); part of the generation. */
  series: string;
  /** Brand name and the name shown for it (Apple: iPhone/iPad/MacBook). */
  brandNames: string[];
  /** Year of release when known; the newest model comes first among equal matches. */
  releaseYear?: number;
};

const words = (value: string) => normalizeSearch(value).split(" ").filter(Boolean);

/** Misspellings of "iPhone", the shop's own list (client request 2026-12-13); "i phone" and "ai-foon" too. */
const IPHONE_TYPOS =
  "iphone iphon iphoon iphoen ipone ipon iphne iphn iphoe ihpone iphnone ipohne iphome iphonne iphhone iphnoe iphine iphane iph0ne " +
  "iphoney iphonr iphonw iphond iphonf iphobe iphomee ipjone ipgone ipyone iphpne iphkne iphno " +
  "ifon ifone ifoon aifon aifone aifoon aiphone aaifon aaifone aaifoon aaiphone";
// Spoken forms: "ai-foon", "eifon", "ajfoon", "ayfone", "i phone".
const IPHONE_SPOKEN = "(?:aa?[ijy]|e[ijy]|[ijy]|aai|ai)[\\s-]*(?:ph|f|v)(?:o+|a)[nm]e?";
const IPHONE_TYPO = new RegExp(`\\b(?:${IPHONE_SPOKEN}|(?:aai|ai|i)[\\s-]+(?:phone|fone|foon)|${IPHONE_TYPOS.replaceAll(" ", "|")})(?![a-z])`, "gi");
const ONEPLUS_TYPO = /\b(?:1|one|won|wan|van)[\s-]*pl[ua]s{1,2}(?![a-z])/gi;
// A brand typed without a space before the model: "iPhoneXS", "OnePlusNord", "galaxys24".
const GLUED = /\b(iphone|ipad|macbook|oneplus|galaxy|pixel|samsung|xiaomi|huawei|oppo|google|motorola|nokia|sony|realme|asus|nintendo|surface|lenovo|poco|redmi)(?=[a-z0-9])/gi;
/** The Switch controller has no page of its own: "joycon drift" is a search for the Switch. */
const JOYCON = /\bjoy[\s-]*cons?\b(?:\s*drift(?:ing)?\b)?/gi;
export const fixSpelling = (query: string) =>
  query.replace(JOYCON, /switch/i.test(query) ? "" : "nintendo switch").replace(IPHONE_TYPO, "iphone ").replace(ONEPLUS_TYPO, "oneplus").replace(GLUED, "$1 ").replace(/\s+/g, " ").trim();

/** Restricted Damerau-Levenshtein distance (a swap of two letters counts as one), stopping early above `max`. */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/** Sounds the client hears often that are too far from the right word for the typo check below. */
const SOUNDS: Record<string, string> = {
  shaomi: "xiaomi", shiaomi: "xiaomi", chaomi: "xiaomi", sjaomi: "xiaomi", hoeawei: "huawei", wawei: "huawei", sumsung: "samsung",
  opo: "oppo", opoo: "oppo", mx: "max", maks: "max", pls: "plus", plas: "plus", ulr: "ultra", oltra: "ultra", ultar: "ultra",
  mni: "mini", mnni: "mini", minni: "mini", flp: "flip", flop: "flip", fld: "fold", fould: "fold", foldd: "fold",
  poko: "poco", pokko: "poco", pocco: "poco", huwai: "huawei", hauwei: "huawei", hawei: "huawei", huawey: "huawei", hwawei: "huawei",
  samsum: "samsung", samsun: "samsung", samsong: "samsung", samsonk: "samsung", sansung: "samsung", samsug: "samsung", samsyng: "samsung",
  galaksy: "galaxy", galacy: "galaxy", galxy: "galaxy", galaxi: "galaxy", gallaxy: "galaxy", galexy: "galaxy",
  picksel: "pixel", piksel: "pixel", pixle: "pixel", pixl: "pixel", gogle: "google", googel: "google", gugle: "google", goggle: "google",
  nrd: "nord", noord: "nord", wanplus: "oneplus", wonplus: "oneplus", oneplas: "oneplus",
  raser: "razr", razer: "razr", rasr: "razr", makbuk: "macbook", makboek: "macbook", macboek: "macbook", mekbuk: "macbook",
  nintando: "nintendo", nintedo: "nintendo", ninetendo: "nintendo", nintnedo: "nintendo", swich: "switch", switsch: "switch", svitch: "switch", sjwitch: "switch",
  honer: "honor", onor: "honor", honnor: "honor", lenavo: "lenovo", lenvo: "lenovo", realmi: "realme", rielme: "realme", rialme: "realme",
  azus: "asus", asis: "asus", experia: "xperia", xpiria: "xperia", exsperia: "xperia", soni: "sony", surfece: "surface", surfase: "surface", sufrace: "surface",
  motorolla: "motorola", motorla: "motorola", motrola: "motorola", motoroola: "motorola", nokya: "nokia", noka: "nokia",
  ari: "air", iar: "air", pormax: "pro max", prow: "pro", prp: "pro",
};

/**
 * Typos in the words of a query (client request 2026-12-16: "zoek alle misspellingen"): a run of 4 or more letters
 * that starts no word of the catalogue becomes the closest catalogue word, one letter off ("samsng", "ultar",
 * "flod8"), two for long words ("galaxie"). Words that do start a catalogue word ("galax") stay as typed.
 */
export function fixTypos(query: string, vocabulary: Set<string>): string {
  const known = [...vocabulary].filter((w) => /^[a-z]{3,}$/.test(w));
  return normalizeSearch(query).replace(/[a-z]{2,}/g, (run) => {
    if (known.some((w) => w.startsWith(run))) return run;
    if (SOUNDS[run]) return SOUNDS[run];
    if (run.length < 3) return run;
    const max = run.length >= 6 ? 2 : 1;
    let best = run;
    let bestDistance = max + 1;
    for (const w of known) {
      const dist = distance(run, w, max);
      if (dist < bestDistance) [best, bestDistance] = [w, dist];
    }
    return best;
  });
}

/**
 * Spaces typed in other places than in the name (client request 2026-12-16): "fold8" is the Fold 8, "s25ultra" the
 * S25 Ultra, "one plus" OnePlus. The query without spaces must start at the start of a word of the name.
 */
export function matchesCompact(terms: string[], hay: string[]): boolean {
  const q = terms.join("");
  return q.length > 0 && hay.some((_, i) => hay.slice(i).join("").startsWith(q));
}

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
  const fits = (t: string[], hay: string[]) => matchesInOrder(t, hay) || matchesCompact(t, hay);
  if (candidates.some((hay) => fits(terms, hay))) return true;
  if (withAliases && matchesModelNumber(query, device.aliases, device.brandNames)) return true;
  // "samsung s25": drop complete brand words typed in front of the model name.
  let i = 0;
  while (i < terms.length - 1 && brandWords.has(terms[i])) i++;
  return i > 0 && names.some((hay) => fits(terms.slice(i), hay));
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
const BRAND_ORDER = ["apple", "samsung", "xiaomi", "redmi", "poco", "oppo", "google", "motorola", "oneplus"];
/** Series not listed come after the listed ones, in menu order; the foldable iPhone comes last of all. */
const SERIES_ORDER = ["Galaxy S", "Galaxy A", "Galaxy Z Flip", "Galaxy Z Fold"];

/** Series headings in menu order, except that OPPO Find N stands above OPPO Find X (client request 2026-12-24). */
export function orderSeries(names: string[]): string[] {
  const x = names.indexOf("OPPO Find X");
  if (x < 0 || names.indexOf("OPPO Find N") <= x) return names;
  const out = names.filter((n) => n !== "OPPO Find N");
  out.splice(x, 0, "OPPO Find N");
  return out;
}

const rankIn = (order: string[], value: string) => (order.includes(value) ? order.indexOf(value) : order.length);
const popularity = (d: SearchableDevice) => [
  rankIn(CATEGORY_ORDER, d.categoryId),
  rankIn(BRAND_ORDER, d.brandId),
  d.series === "iPhone Duo" ? SERIES_ORDER.length + 1 : rankIn(SERIES_ORDER, d.series),
];

/**
 * Orders search results (client request 2026-12-07). `devices` come in menu order (newest generation first, most
 * expensive model first). Phones come before tablets, laptops and consoles, then by popularity (above);
 * generations of the same brand and series keep the menu order, and so do the models within a generation: "17" gives
 * the 17 Pro Max, 17 Pro, 17, 17e and then the Air (Martijn, 2027-01-01, replaces the base model first). A model whose
 * name the visitor typed in full goes to the top; models found only through another name (alias) go last.
 */
export function rankDevices<T extends SearchableDevice>(devices: T[], query: string): T[] {
  const q = words(query).join(" ");
  const generationRank = new Map<string, number>();
  // Newest first (client request 2026-12-20): by release year, so a vague query ("mic", "macbook", "ipad air") starts with the
  // latest model. Without a year: the year in the name ("… 2023 M2"), else the year of the newer model before it in the menu.
  // "iPhone 16e" is a variant of the 16, not a newer generation: it sorts under the base model's year.
  const byName = new Map(devices.map((d) => [words(d.name).join(" "), d]));
  const base = (d: T) => byName.get(words(d.name).join(" ").replace(/(\d)e\b/, "$1")) ?? d;
  const own = (d: T): number => (base(d) !== d ? own(base(d)) : 0) || d.releaseYear || Number(/\b(20\d\d)\b/.exec(d.name)?.[1]) || 0;
  const genYear = new Map<string, number>();
  for (const d of devices) if (own(d)) genYear.set(`${d.brandId}|${generationOf(d.name)}`, Math.max(own(d), genYear.get(`${d.brandId}|${generationOf(d.name)}`) ?? 0));
  const year = new Map<string, number>();
  const lastYear: Record<string, number> = {};
  for (const d of devices) {
    const y = own(d) || genYear.get(`${d.brandId}|${generationOf(d.name)}`) || lastYear[d.brandId] || 0;
    lastYear[d.brandId] = y;
    year.set(d.id, y);
  }
  const gen = (d: T) => `${d.brandId}|${generationOf(d.name).replace(/(\d)e$/, "$1")}`;
  devices.forEach((d) => {
    const g = gen(d);
    if (!generationRank.has(g)) generationRank.set(g, generationRank.size);
  });
  const position = new Map(devices.map((d, i) => [d.id, i]));
  const exact = (d: T) => {
    const n = words(d.name).join(" ");
    return q.length > 0 && d.brandNames.some((b) => [n, `${words(b).join(" ")} ${n}`].includes(q));
  };
  // "17 pro" without the brand is the 17 Pro, so that one comes before the 17 Pro Max; a number alone names no model.
  const typed = (d: T) => !/\d$/.test(q) && words(d.name).some((_, i, w) => w.slice(i).join("") === q.replaceAll(" ", ""));
  // Client request 2026-12-13: "s" or "a5" means the Galaxy series, ahead of "SE", "Air", "Apple" and model numbers.
  const terms = words(query);
  const galaxy = (d: T) => {
    const w = words(d.name);
    const rest = w.slice(w.indexOf("galaxy") + 1);
    return d.categoryId === "smartphone" && w.includes("galaxy") && terms.every((t, i) => rest[i]?.startsWith(t));
  };
  // Aliases that are plain names ("iPhone 17 Air" for the iPhone Air, client request 2026-12-18) rank as the name;
  // only model numbers rank last.
  // Client request 2026-12-18: "x" means Xiaomi, ahead of the iPhone X; "p" and "g" mean Pixel (before Galaxy), "m" the MacBook (before Motorola), "r" realme (before OPPO Reno).
  const LETTER_FIRST: Record<string, (d: T) => boolean> = {
    x: (d) => d.brandId === "xiaomi",
    p: (d) => d.brandId === "google",
    g: (d) => d.brandId === "google",
    r: (d) => d.brandId === "realme",
    m: (d) => d.categoryId === "laptop" && d.brandId === "apple",
  };
  const xiaomi = (d: T) => terms.length === 1 && !!LETTER_FIRST[terms[0]]?.(d);
  const nameMatch = new Map(
    devices.map((d) => [d.id, matchesDevice(query, { ...d, name: d.name, aliases: d.aliases.filter((a) => !codeForms(a).length) })]),
  );
  // Typed in order from the name itself ("ipad pro" → iPad Pro) beats a match that needed the brand word dropped ("A20 Pro").
  const strict = new Map(devices.map((d) => [d.id, matchesDevice(query, { ...d, brandNames: [] }, false)]));
  return [...devices].sort((a, b) => {
    const ea = exact(a) ? 0 : 1;
    const eb = exact(b) ? 0 : 1;
    if (ea !== eb) return ea - eb;
    const xa = xiaomi(a) ? 0 : 1;
    const xb = xiaomi(b) ? 0 : 1;
    if (xa !== xb) return xa - xb;
    const sa = galaxy(a) ? 0 : 1;
    const sb = galaxy(b) ? 0 : 1;
    if (terms.length && sa !== sb) return sa - sb;
    const na = nameMatch.get(a.id) ? 0 : 1;
    const nb = nameMatch.get(b.id) ? 0 : 1;
    if (na !== nb) return na - nb;
    const pa = popularity(a);
    const pb = popularity(b);
    const differs = pa.findIndex((rank, i) => rank !== pb[i]);
    if (differs >= 0) return pa[differs] - pb[differs];
    const ta = strict.get(a.id) ? 0 : 1;
    const tb = strict.get(b.id) ? 0 : 1;
    if (ta !== tb) return ta - tb;
    const ya = year.get(a.id)!;
    const yb = year.get(b.id)!;
    if (ya !== yb) return yb - ya;
    const ga = generationRank.get(gen(a))!;
    const gb = generationRank.get(gen(b))!;
    if (ga !== gb) return ga - gb;
    const fa = typed(a) ? 0 : 1;
    const fb = typed(b) ? 0 : 1;
    if (fa !== fb) return fa - fb;
    return position.get(a.id)! - position.get(b.id)!;
  });
}

const vocabularies = new WeakMap<SearchableDevice[], Set<string>>();
function vocabularyOf(devices: SearchableDevice[]) {
  let v = vocabularies.get(devices);
  if (!v) {
    v = new Set(devices.flatMap((d) => [d.name, d.series, ...d.brandNames, ...d.aliases].flatMap(words)));
    vocabularies.set(devices, v);
  }
  return v;
}

/** Look-alike digits typed for letters: "Pr0" → "Pro", "ult4" → "ulta". Only runs that start with two letters. */
const leet = (q: string) => q.replace(/\b[a-z]{2,}[0-9]+[a-z0-9]*\b/gi, (w) => (/^[a-z]{2,}\d{1,2}$/i.test(w) && /^(?:pro|plus|ultra|mini|max|lite|fold|flip)/i.test(w.replace(/0/g, "o").replace(/1/g, "l")) ? w.replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s") : w));

/** Terms that are a prefix of later words of the name, in order but not next to each other ("pixel fold", "iphone 15 max"). */
function matchesLoose(terms: string[], device: SearchableDevice) {
  const names = [device.name, ...device.aliases].map(words);
  return names.some((n) => {
    for (const brand of [[], ...device.brandNames.map(words)]) {
      const hay = [...brand, ...n];
      let at = 0;
      if (terms.every((t) => { const i = hay.findIndex((w, j) => j >= at && w.startsWith(t)); at = i + 1; return i >= 0; })) return true;
    }
    return false;
  });
}

/** Devices the shop does not repair (AirPods, Apple Watch): the search answers as the FAQ does (Martijn, 2026-12-30). */
export function notRepaired(query: string): "airpods" | "apple-watch" | null {
  const q = words(fixSpelling(query)).join(" ");
  if (/\bair ?pods?\b/.test(q)) return "airpods";
  return /\b(apple ?watch|i ?watch)(es)?\b/.test(q) ? "apple-watch" : null;
}

/**
 * Matching devices for a query, ranked. Client request 2026-12-20: any spelling a visitor may use ("aaifone", "Samsug",
 * "PIXLE 8", "iphone-15", "ipad pro 13 inch") finds the right model. Capitals, accents and punctuation never matter
 * (`normalizeSearch`); when nothing matches, the query is tried without "inch", with look-alike digits and finally
 * with words skipped between the ones typed.
 */
export function searchDevices<T extends SearchableDevice>(devices: T[], query: string): T[] {
  const vocabulary = vocabularyOf(devices);
  const attempt = (q: string, loose = false) => {
    const spelled = fixSpelling(q);
    const fixed = fixTypos(spelled, vocabulary);
    const found = devices.filter((d) =>
      loose ? matchesLoose(words(fixed), d) : matchesDevice(fixed, d) || matchesDevice(spelled, d),
    );
    return found.length ? rankDevices(found, fixed) : [];
  };
  // The query as typed still counts, so a model number is never "corrected".
  const noInch = query.replace(/\b(?:inch|inches|inc|zoll)\b/gi, " ");
  const tries: [string, boolean][] = [[query, false], [noInch, false], [leet(query), false], [query, true], [noInch, true], [leet(query), true]];
  for (const [q, loose] of tries) {
    const found = attempt(q, loose);
    if (found.length) return found;
  }
  // "iphone 12 software": a word behind the model number that no device has says what is wrong with it.
  const terms = words(fixSpelling(query));
  let end = terms.length;
  while (end > 1 && !/\d/.test(terms[end - 1]) && ![...vocabulary].some((w) => w.startsWith(terms[end - 1]))) end--;
  return end < terms.length && terms.slice(0, end).some((w) => /\d/.test(w)) ? searchDevices(devices, terms.slice(0, end).join(" ")) : [];
}
