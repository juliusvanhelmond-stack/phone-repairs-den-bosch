import { normalizeSearch } from "@/lib/utils";

/** Words that say nothing about the subject, so "wat kost een scherm" looks for "kost" and "scherm". */
const FILLER = new Set(
  "ik je jij jullie mijn me mij het de een is zijn er en of als dan dat dit die te om op in aan bij voor van met wat hoe waar wanneer waarom welke wie kan kun kunnen moet wil heb heeft ook nog wel i you my me the a an is are it to on in at for of with what how where when why which can do does have has your".split(" "),
);

/**
 * Which questions (`texts`: question and answer) fit what the visitor types: those with every word that matters, in any
 * order, also inside a longer word. When none has them all ("foto's kwijt"), those with one of the words.
 */
export function faqMatches(query: string, texts: string[]): boolean[] {
  const words = normalizeSearch(query).split(" ").filter((w) => w.length > 1);
  const wanted = words.filter((w) => !FILLER.has(w));
  const terms = wanted.length ? wanted : words;
  const hits = texts.map((text) => {
    const hay = ` ${normalizeSearch(text)}`;
    // Short words only at the start of a word: "pin" is not in "opinie".
    return terms.filter((w) => hay.includes(w.length < 4 ? ` ${w}` : w)).length;
  });
  const all = hits.some((n) => n === terms.length) ? terms.length : 1;
  return hits.map((n) => n >= all);
}
