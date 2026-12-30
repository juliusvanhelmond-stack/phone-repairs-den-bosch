/** Offline test for the repair words in the search bar ("iphone 15 pro scherm"). */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { damageSearch } from "../../src/lib/damage-search";
import { repairSearch, withoutHalfRepairWord } from "../../src/lib/repair-search";

let failures = 0;
function expect(name: string, actual: unknown, expected: unknown) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  console.log(`${ok ? "✓" : "✗"} ${name}${ok ? "" : `: ${JSON.stringify(actual)}`}`);
}
const split = (q: string) => {
  const { repairId, rest } = repairSearch(damageSearch(q).rest);
  return [repairId ?? "", rest];
};

for (const [q, repair, rest] of [
  ["iphone 15 pro scherm", "scherm-vervangen", "iphone 15 pro"],
  ["samsung a54 batterij", "batterij-vervangen", "samsung a54"],
  ["wat kost een nieuw scherm voor mijn iPhone 13?", "scherm-vervangen", "iPhone 13?"],
  ["accu s24 ultra", "batterij-vervangen", "s24 ultra"],
  ["pixel 9 oplaadpoort", "oplaadpoort-repareren", "pixel 9"],
  ["iphone 14 screen replacement cost", "scherm-vervangen", "iphone 14"],
  ["iphone 12 back glass", "achterkant-vervangen", "iphone 12"],
  ["iphone 13 camera glas", "camera-repareren", "iphone 13"],
  ["s23 batery", "batterij-vervangen", "s23"],
  ["iphone 11 prijs", "", "iphone 11"],
  ["scherm kapot", "scherm-vervangen", ""],
  ["telefoon scherm", "scherm-vervangen", ""],
  ["iphone 13", "", "iphone 13"],
  ["iphone 12 barst in scherm", "scherm-vervangen", "iphone 12"],
  ["iphone gaat niet aan", "", "iphone"],
  ["mijn iphone 13", "", "iphone 13"],
  ["mijn iphone 13 doet het niet", "", "iphone 13"],
  ["iphone 12 usb-c poort", "oplaadpoort-repareren", "iphone 12"],
])
  expect(`"${q}"`, split(q), [repair, rest]);
expect("half a repair word", withoutHalfRepairWord("iphone 15 pro sch"), "iphone 15 pro");
expect("half a model word stays", withoutHalfRepairWord("iphone 15 ultra"), null);

// No model, brand or model number of the shop may lose a word.
const dir = "src/content/toestellen";
const names = readdirSync(dir).flatMap((f) => {
  const d = JSON.parse(readFileSync(`${dir}/${f}`, "utf8"));
  return [d.name, ...(d.aliases ?? [])] as string[];
});
expect("device names stay whole", names.filter((n) => n && repairSearch(n).rest !== n.replace(/ reparatie\b/, "")), []);
for (const id of ["scherm-vervangen", "batterij-vervangen", "oplaadpoort-repareren", "camera-repareren", "achterkant-vervangen", "toetsenbord-vervangen", "overige-reparaties"])
  expect(`repair exists: ${id}`, readFileSync("src/data/repairs.json", "utf8").includes(`"${id}"`), true);
expect("page for other brands exists", existsSync("src/content/pages/bijzondere-merken-reparatie.json"), true);
if (failures) process.exit(1);
