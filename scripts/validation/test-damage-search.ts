/** Offline test for the water damage / motherboard words in the search bar. */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { damageSearch } from "../../src/lib/damage-search";

let failures = 0;
function expect(name: string, ok: boolean) {
  if (!ok) failures++;
  console.log(`${ok ? "✓" : "✗"} ${name}`);
}
const first = (q: string) => damageSearch(q).links[0]?.path.split("/")[1] ?? "";

for (const q of ["water", "wate", "Waterschade", "watershade", "watreschade", "water schade", "vocht", "nat", "telefoon nat geworden", "in het water gevallen", "wet phone", "water damage", "liquid", "koffie", "watr", "watter", "waterschde", "watershcade", "wter schade", "vogt", "vochtschade", "fell in the water", "dropped in sea", "soaked", "drowned", "coffee spill", "rain", "liquid damage", "corrosion", "zeewater"])
  expect(`water: ${q}`, first(q) === "waterschade-reparatie-phone-repairs");
for (const q of ["moederbord", "moeder bord", "moedrebord", "moerbord", "moerborder", "moederbordreparatie", "moederb", "motherboard", "mother board", "logic board", "logicboard", "printplaat", "mainboard", "moeterbord", "moederbrod", "modderbord", "motherbaord", "mohterboard", "motheboard", "main board", "circuit board", "micro soldering", "printplat"])
  expect(`board: ${q}`, first(q) === "moederbord-reparatie-den-bosch");
for (const q of ["iphone 13", "moto g", "motorola", "note 20", "watch", "redmi", "nothing phone", "scherm", "batterij", "oneplus nord", "a54", ""])
  expect(`no links: ${q}`, damageSearch(q).links.length === 0);
expect("device words stay", damageSearch("iphone 13 waterschade").rest === "iphone 13");
expect("only damage words leave nothing", damageSearch("in het water gevallen").rest === "");

// No model name of the shop may set it off.
const dir = "src/content/toestellen";
const hit = readdirSync(dir).map((f) => JSON.parse(readFileSync(`${dir}/${f}`, "utf8")).name as string).filter((n) => n && damageSearch(n).links.length);
expect(`no device name matches ${hit.slice(0, 5).join(", ")}`, hit.length === 0);
for (const slug of ["data-van-je-kapotte-telefoon-halen", "waterdichtheid-telefoons"]) expect(`blog exists: ${slug}`, existsSync(`src/content/blog/${slug}.mdoc`));
for (const id of ["waterschade-reparatie-phone-repairs", "moederbord-reparatie-den-bosch"]) expect(`page exists: ${id}`, existsSync(`src/content/pages/${id}.json`));
if (failures) process.exit(1);
