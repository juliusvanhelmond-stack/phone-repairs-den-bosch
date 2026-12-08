import { normalizeSearch } from "@/lib/utils";

/** What the model search needs to know about a device. */
export type SearchableDevice = {
  id: string;
  name: string;
  aliases: string[];
  /** Series in the menu ("iPhone 13", "Galaxy S", "Pixel Pro Fold"); part of the generation. */
  series: string;
  /** Brand name and the name shown for it (Apple: iPhone/iPad/MacBook). */
  brandNames: string[];
};

const words = (value: string) => normalizeSearch(value).split(" ").filter(Boolean);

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
 * Orders search results (client request 2026-12-07). `devices` come in menu order (newest generation first, most
 * expensive model first). Generations keep that order; within a generation the base model comes first ("iPhone 13"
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
  const byName = new Map(devices.map((d) => [d.id, matchesDevice(query, d, false)]));
  return [...devices].sort((a, b) => {
    const ea = exact(a) ? 0 : 1;
    const eb = exact(b) ? 0 : 1;
    if (ea !== eb) return ea - eb;
    const na = byName.get(a.id) ? 0 : 1;
    const nb = byName.get(b.id) ? 0 : 1;
    if (na !== nb) return na - nb;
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
  return rankDevices(
    devices.filter((d) => matchesDevice(query, d)),
    query,
  );
}
