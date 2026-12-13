/**
 * Offline test for the model search (client request 2026-12-07), on a small synthetic list in menu order.
 * Usage: npm run test:parser (runs after the parser test)
 */
import { searchDevices, type SearchableDevice } from "../../src/lib/model-search";

let failures = 0;
function expect(name: string, actual: unknown, expected: unknown) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  console.log(`${ok ? "✓" : "✗"} ${name}${ok ? "" : `\n    expected ${JSON.stringify(expected)}\n    got      ${JSON.stringify(actual)}`}`);
}

const dev = (id: string, name: string, series: string, brandNames: string[], aliases: string[] = []): SearchableDevice => ({
  id,
  brandId: brandNames[0].toLowerCase(),
  categoryId: "smartphone",
  name,
  series,
  brandNames,
  aliases,
});
const apple = ["Apple", "iPhone"];
const samsung = ["Samsung"];
const list = [
  dev("13pm", "iPhone 13 Pro Max", "iPhone 13", apple),
  dev("13p", "iPhone 13 Pro", "iPhone 13", apple),
  dev("13", "iPhone 13", "iPhone 13", apple),
  dev("13m", "iPhone 13 mini", "iPhone 13", apple),
  dev("11", "iPhone 11", "iPhone 11", apple, ["A2161"]),
  dev("s25u", "Samsung Galaxy S25 Ultra", "Galaxy S", samsung),
  dev("s25p", "Samsung Galaxy S25+", "Galaxy S", samsung),
  dev("s25", "Samsung Galaxy S25", "Galaxy S", samsung),
  dev("s25fe", "Samsung Galaxy S25 FE", "Galaxy S", samsung),
];
const ids = (q: string) => searchDevices(list, q).map((d) => d.id);

expect("base model first, then cheapest to most expensive", ids("iPhone 13"), ["13", "13m", "13p", "13pm"]);
expect("words in order: '13 m' is the mini, not the Pro Max", ids("iphone 13 m"), ["13m"]);
expect("'13 p' finds Pro and Pro Max", ids("iphone 13 p"), ["13p", "13pm"]);
expect("model typed in full comes first", ids("iphone 13 pro max")[0], "13pm");
expect("brand word in front", ids("samsung s25"), ["s25", "s25fe", "s25p", "s25u"]);
expect("'s25 u' is the Ultra", ids("s25 u"), ["s25u"]);
expect("terms start a word (no A2161 for iPhone 16)", ids("iphone 16"), []);
expect("plus sign", ids("s25+"), ["s25p"]);

const letters = [
  dev("se", "iPhone SE 2022", "iPhone SE", apple),
  dev("air", "iPhone Air", "iPhone 17", apple, ["A3517"]),
  dev("s25", "Samsung Galaxy S25", "Galaxy S", samsung),
  dev("a55", "Samsung Galaxy A55", "Galaxy A", samsung),
];
const first = (q: string) => searchDevices(letters, q)[0]?.id;
expect("'s' starts with the Galaxy S, not the iPhone SE", first("s"), "s25");
expect("'a' starts with the Galaxy A, not an Apple model", first("a"), "a55");
expect("'se' is still the iPhone SE", first("se"), "se");
expect("a full model number still works", first("a3517"), "air");

if (failures) {
  console.error(`\n${failures} model search check(s) failed`);
  process.exit(1);
}
console.log("\nAll model search checks passed");
