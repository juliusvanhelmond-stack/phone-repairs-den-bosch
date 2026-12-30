/** Offline test for the search on the FAQ page: what visitors type finds the right question. Usage: npm run test:parser */
import faqs from "../../src/data/generated/faqs.json";
import { FAQ_GROUPS } from "../../src/lib/faq-groups";
import { faqMatches } from "../../src/lib/faq-search";

const texts = faqs.map((f) => [f.question, ...f.answer].join(" "));
const ids = (q: string) => faqMatches(q, texts).flatMap((fits, i) => (fits ? faqs[i].id : []));
for (const [typed, id] of [
  ["parkeren", "parkeren"],
  ["Hoe lang duurt een reparatie", "hoe-lang-duurt-een-telefoonreparatie"],
  ["kan ik wachten?", "kan-ik-op-mijn-reparatie-wachten"],
  ["airpods", "repareren-jullie-ook-air-pods"],
  ["GARANTIE", "faq-krijg-ik-garantie-op-de-reparatie"],
  ["foto's kwijt", "blijven-mijn-foto-s-contacten-en-whats-app-berichten-behouden-tijdens-de-reparatie"],
  ["schade water", "faq-water-koffie-over-mijn-iphone-gegooid"],
]) if (!ids(typed).includes(id)) throw new Error(`FAQ search: "${typed}" does not find ${id}: ${ids(typed)}`);
if (ids("wasmachine").length) throw new Error("FAQ search finds nonsense");
if (ids("").length !== faqs.length) throw new Error("empty query hides questions");
const known = new Set(FAQ_GROUPS.map((g) => g.id));
for (const f of faqs) if ("group" in f && !known.has(f.group!)) throw new Error(`${f.id}: unknown subject ${f.group}`);
console.log("✓ FAQ search and subjects");
