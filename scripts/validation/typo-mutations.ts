/**
 * Stress test for the model search (client request 2026-12-20): every device of the catalogue is searched with
 * mistyped, wrongly capitalised and wrongly punctuated versions of its own name; the device must be among the top 10.
 * Usage: npx tsx scripts/validation/typo-mutations.ts [--show]
 */
import { brandLabel, brands, finderIndex } from "../../src/lib/catalog";
import { searchDevices } from "../../src/lib/model-search";

const bn = new Map(brands.map((b) => [b.id, b]));
const idx = finderIndex().map((d) => ({
  ...d,
  brandNames: [...new Set([bn.get(d.brandId)?.name ?? "", brandLabel(d.brandId, d.categoryId)].filter(Boolean))],
}));

let seed = 7;
const rnd = (n: number) => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296) * n | 0;
const typo = (w: string) => {
  if (w.length < 4 || /\d/.test(w)) return w;
  const i = 1 + rnd(w.length - 2);
  switch (rnd(4)) {
    case 0: return w.slice(0, i) + w.slice(i + 1); // missing letter
    case 1: return w.slice(0, i) + w[i] + w.slice(i); // doubled letter
    case 2: return w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2); // swapped
    default: return w.slice(0, i) + "qwertyuiopasdfghjklzxcvbnm"[rnd(26)] + w.slice(i + 1); // wrong letter
  }
};
const caps = (s: string) => [...s].map((c) => (rnd(2) ? c.toUpperCase() : c.toLowerCase())).join("");
const kinds: Record<string, (name: string) => string> = {
  "hoofdletters": (n) => caps(n),
  "ALLES HOOFDLETTERS": (n) => n.toUpperCase(),
  "typfout": (n) => n.split(" ").map(typo).join(" "),
  "typfout + hoofdletters": (n) => caps(n.split(" ").map(typo).join(" ")),
  "koppeltekens": (n) => n.replace(/ /g, "-"),
  "leestekens": (n) => n.replace(/ /g, ", ").replace(/$/, "!"),
  "zonder spaties": (n) => n.replace(/ /g, ""),
  "dubbele spaties": (n) => `  ${n.replace(/ /g, "   ")}  `,
  "merk weggelaten": (n) => n.split(" ").slice(1).join(" ") || n,
};
const show = process.argv.includes("--show");
let total = 0, miss = 0;
for (const [kind, make] of Object.entries(kinds)) {
  let bad = 0;
  const examples: string[] = [];
  for (const d of idx) {
    const q = make(d.name.replace(/[″"]/g, ""));
    const ok = searchDevices(idx, q).slice(0, 10).some((x) => x.id === d.id);
    total++;
    if (!ok) { bad++; miss++; if (examples.length < 6) examples.push(q); }
  }
  console.log(`${kind}: ${idx.length - bad}/${idx.length}`);
  if (show) examples.forEach((e) => console.log(`   ✗ ${e}`));
}
console.log(`totaal ${total - miss}/${total}`);
