/**
 * Offline test for the model search (client request 2026-12-07), on a small synthetic list in menu order.
 * Usage: npm run test:parser (runs after the parser test)
 */
import { fixSpelling, notRepaired, orderSeries, searchDevices, type SearchableDevice } from "../../src/lib/model-search";
import { qualityText } from "../../src/lib/quality-text";
import { plainLabel } from "../content/devices";
import { priceRowNote, qualityOption } from "../../src/lib/utils";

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

// Martijn, 2027-01-01: a number starts with the Pro Max, then the Pro and the rest in menu order.
expect("a number: most expensive model first", ids("13"), ["13pm", "13p", "13", "13m"]);
expect("model typed in full first, then the menu order", ids("iPhone 13"), ["13", "13pm", "13p", "13m"]);
expect("'13 pro' without the brand is the Pro, not the Pro Max", [ids("13 pro"), ids("13pro")], [["13p", "13pm"], ["13p", "13pm"]]);
expect("complaint behind the model number", ids("iphone 11 software"), ["11"]);
expect("unknown word before the number stays a miss", ids("iphone lumia 11"), []);
expect("unknown brand stays a miss", ids("fairphone 5"), []);
expect("joy-con means the Switch", fixSpelling("joy-con drift"), "nintendo switch");
expect("joycon behind the Switch", fixSpelling("switch lite joycon"), "switch lite");
expect("words in order: '13 m' is the mini, not the Pro Max", ids("iphone 13 m"), ["13m"]);
expect("'13 p' finds Pro and Pro Max", ids("iphone 13 p"), ["13pm", "13p"]);
expect("model typed in full comes first", ids("iphone 13 pro max")[0], "13pm");
expect("brand word in front", ids("samsung s25"), ["s25u", "s25p", "s25", "s25fe"]);
expect("'s25 u' is the Ultra", ids("s25 u"), ["s25u"]);
expect("terms start a word (no A2161 for iPhone 16)", ids("iphone 16"), []);
expect("plus sign", ids("s25+"), ["s25p"]);
// Client request 2026-12-20: a vague query starts with the newest model, whatever the menu order.
const seventeen = [
  dev("17pm", "iPhone 17 Pro Max", "iPhone 17", apple),
  dev("17p", "iPhone 17 Pro", "iPhone 17", apple),
  dev("air", "iPhone Air", "iPhone 17", apple, ["iPhone 17 Air"]),
  dev("17", "iPhone 17", "iPhone 17", apple),
  dev("17e", "iPhone 17e", "iPhone 17", apple),
];
expect("'17' ends with the 17e and then the Air", searchDevices(seventeen, "17").map((d) => d.id), ["17pm", "17p", "17", "17e", "air"]);
const air = (id: string, name: string, releaseYear: number) => ({ ...dev(id, name, "MacBook Air", ["MacBook"]), releaseYear });
const macs = [air("m2", "MacBook Air 13″ 2022 M2", 2022), air("m4", "MacBook Air 13″ 2025 M4", 2025), air("m3", "MacBook Air 13″ 2024 M3", 2024)];
expect("newest model first", searchDevices(macs, "macbook").map((d) => d.id), ["m4", "m3", "m2"]);
// Client request 2026-12-20: every spelling, capitals and punctuation finds the model.
expect("spoken 'aaifon'", ids("AAIFON 13")[0], "13");
expect("'eifon' and 'ajfoon'", [ids("eifon 13")[0], ids("ajfoon 13")[0]], ["13", "13"]);
expect("capitals and hyphen", ids("IPhOnE-13")[0], "13");
expect("brand glued to the model", ids("iPhone13mini"), ["13m"]);
expect("typo in a short word", ids("samsung s25 ultr"), ["s25u"]);
expect("'samsum' and 'galxy'", [ids("SAMSUM s25")[0], ids("galxy s25")[0]], ["s25u", "s25u"]);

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

const codes = [
  dev("s24fe", "Samsung Galaxy S24 FE", "Galaxy S", samsung, ["Samsung S24 FE", "SM-S721B"]),
  dev("tab", "Samsung Galaxy Tab S11", "Galaxy Tab", samsung, ["SM-X730 SM-X736B"]),
  dev("xz", "Sony Xperia 1", "Xperia", ["Sony"], ["XQ-CT54"]),
  dev("ip11", "iPhone 11 Pro", "iPhone 11", apple, ["iPhone 11 Pro (A2160, A2215 en A2217)"]),
  dev("razr", "Motorola Razr 50 Ultra", "Razr", ["Motorola"], ["Motorola Razr 50 Ultra (XT2451)"]),
  dev("p30", "Huawei P30 Pro", "P", ["Huawei"], ["VOG-L29"]),
];
const found = (q: string) => searchDevices(codes, q).map((d) => d.id);
for (const q of ["SM-S721B", "sm-s721b", "sms721b", "sm721b", "sm721", "s721b", "s721", "721b", "SM S721 B", "sm-s721b/ds", "samsung sm721b"]) {
  expect(`model number '${q}'`, found(q), ["s24fe"]);
}
expect("second code in one alias, typed without the B", found("x736"), ["tab"]);
expect("stored without letter suffix, typed with it", found("sm-x730b"), ["tab"]);
expect("other brands ignore dashes too", found("xqct54"), ["xz"]);
for (const q of ["a2215", "A 2215", "2215", "iphone a2215"]) expect(`Apple '${q}'`, found(q), ["ip11"]);
for (const q of ["xt2451", "XT-2451", "2451", "xt2451-3"]) expect(`Motorola '${q}'`, found(q), ["razr"]);
for (const q of ["vogl29", "vog l29", "VOG-L29"]) expect(`Huawei '${q}'`, found(q), ["p30"]);
expect("Sony without the letters before the dash", found("ct54"), ["xz"]);
expect("another model number finds nothing", found("sm722b"), []);

for (const q of `Iphone iphone IPHONE IPhone i-phone i~phone Iphon Iphoen Ipone Iphne Ihpone Iphnone Ipohne Iphome Iphonne Iphhone
  Ifone Ifoon Aifoon Aiphone Aifone IphOne Iphnoe Iphn Iphoe Iphine Iphane Iph0ne Aaiphone iphoney iphonr iphonw iphond iphonf iphobe iphomee ipjone ipgone ipyone iphpne iphkne iphno aaifoon`.split(/\s+/).map((q) => q.replace("~", " ")))
  expect(`misspelled '${q} 13'`, ids(`${q} 13`), ids("iphone 13"));
expect("misspelling glued to the number", ids("ifoon13"), ids("iphone 13"));
expect("'ipad' is not an iPhone", ids("ipad"), []);

// Typos and spaces (client request 2026-12-16).
const typos = [
  ...list,
  dev("f8u", "Samsung Galaxy Z Fold 8 Ultra", "Galaxy Z Fold", samsung),
  dev("f8", "Samsung Galaxy Z Fold 8", "Galaxy Z Fold", samsung),
  dev("fl7", "Samsung Galaxy Z Flip 7", "Galaxy Z Flip", samsung),
  dev("op", "OnePlus 13", "OnePlus", ["OnePlus"]),
  dev("x15", "Xiaomi 15", "Xiaomi", ["Xiaomi"]),
];
const t = (q: string) => searchDevices(typos, q).map((d) => d.id);
for (const q of ["fold8", "fold 8", "Fold8", "flod 8", "fodl8", "z fold8", "zfold 8", "samsung fold8", "galaxy zfold8", "samsng fold 8"]) expect(`'${q}'`, t(q), ["f8u", "f8"]);
expect("'fold8ultra'", t("fold8ultra"), ["f8u"]);
expect("'fold 8 ulta'", t("fold 8 ulta"), ["f8u"]);
expect("'flip7'", t("flip7"), ["fl7"]);
expect("'filp 7'", t("filp 7"), ["fl7"]);
expect("'s25ultra'", t("s25ultra"), ["s25u"]);
expect("'galaxi s25 ultar'", t("galaxi s25 ultar"), ["s25u"]);
expect("'galaxie s25 ultra'", t("galaxie s25 ultra"), ["s25u"]);
expect("'one plus 13'", t("one plus 13"), ["op"]);
expect("'oneplus13'", t("oneplus13"), ["op"]);
expect("'shaomi 15'", t("shaomi 15"), ["x15"]);
expect("'xiomi 15'", t("xiomi 15"), ["x15"]);
expect("'iphone13promax'", t("iphone13promax"), ["13pm"]);
expect("a word that starts a name stays as typed", t("galax s25 u"), ["s25u"]);

const note = (label: string) => priceRowNote({ label, repairId: "batterij-vervangen" })?.nl ?? "";
expect("note Service Pack", note("Batterij origineel Apple Service pack vervangen"), "Batterijcapaciteit 100%");
expect("note iPad", note("Batterij origineel vervangen"), "");
const option = (label: string, extra = {}) => {
  const q = qualityOption({ label, ...extra });
  return [q.title, q.part, q.info].join("|");
};
expect("Apple service pack", option("Scherm vervangen origineel Apple service pack"), "Origineel||Origineel Apple service pack");
expect("Samsung service pack", option("Scherm incl. frame vervangen origineel Samsung service pack, zoals Samsung vereist"), "Origineel|Scherm incl. frame vervangen|Origineel Samsung service pack, zoals Samsung vereist");
const appleTitle = (label: string) => qualityOption({ label }, true).title;
expect("Apple service pack title", appleTitle("Scherm vervangen origineel Apple service pack"), "Origineel Apple");
expect("Apple pulled title", appleTitle("Batterij origineel pulled vervangen"), "Origineel Apple pulled");
const line = (label: string) => qualityText({ label, original: true, repairId: "overige-reparaties" }, true, "nl").line;
expect("defect stays out of the part name", line("Handsfree/muziek luidspreker defect vervangen"), "Handsfree/muziek luidspreker vervangen origineel Apple service pack. Direct vanuit Apple geleverd, nieuw in de fabrieksverpakking.");
expect("leading complaint goes behind", line("Geen/slecht beeld LCD incl. scherm (glas) vervangen"), "LCD incl. scherm (glas) vervangen origineel Apple service pack (Geen/slecht beeld). Direct vanuit Apple geleverd, nieuw in de fabrieksverpakking.");
for (const typed of ["origineel Apple. origineel Apple service pack", "origineel Apple service pack origineel Apple service pack", "origineel Apple service pack"])
  for (const sentence of ["Direct vanuit Apple aan mij geleverd, nieuw uit de fabrieksverpakking.", "Direct vanuit Apple geleverd, nieuw in de fabrieksverpakking."])
    expect(`sentence typed in the CMS shows once (${typed}. ${sentence})`, line(plainLabel(`Scherm (glas) vervangen ${typed}. ${sentence}`)), "Scherm (glas) vervangen origineel Apple service pack. Direct vanuit Apple geleverd, nieuw in de fabrieksverpakking.");
expect("pulled text typed in the CMS is translated", qualityText({ label: plainLabel("Scherm (glas) vervangen origineel Apple pulled. Origineel Apple scherm afkomstig uit een gedemonteerde iPad"), repairId: "scherm-vervangen" }, true, "en").line, "Screen (glass) replacement, original Apple pulled. Original Apple screen from a dismantled iPad.");
expect("quality-only label gets the part", qualityText({ label: "Premium Soft OLED", repairId: "scherm-vervangen" }, true, "nl").line?.split(".")[0], "Scherm vervangen Premium Soft OLED");
expect("other brand service pack names the maker", qualityText({ label: "Trilmotor vervangen (origineel Poco service pack, zoals Xiaomi vereist)", original: true }, false, "nl").line, "Trilmotor vervangen (origineel Poco service pack, zoals Xiaomi vereist). Direct vanuit Xiaomi geleverd, nieuw in de fabrieksverpakking.");
expect("pulled reads as one text", line("Scherm vervangen origineel pulled (origineel scherm afkomstig uit een gedemonteerde iPhone)"), "Scherm vervangen origineel Apple pulled. Origineel Apple scherm afkomstig uit een gedemonteerde iPhone.");
const partOf = (label: string) => qualityText({ label }, true, "nl").part;
expect("Soft OLED row names the part", partOf("Scherm vervangen Premium Soft OLED"), "Scherm vervangen");
expect("pulled row names the part", partOf("Batterij origineel pulled vervangen"), "Batterij vervangen");
expect("Apple refurbished title", appleTitle("Scherm vervangen origineel refurbished"), "Origineel Refurbished");
expect("pulled screen", option("Scherm vervangen origineel pulled (origineel scherm afkomstig uit een nieuw toestel)"), "Origineel pulled||Origineel scherm afkomstig uit een nieuw toestel");
expect("pulled battery", option("Batterij origineel pulled vervangen (originele batterij afkomstig uit een gedemonteerd toestel)"), "Origineel pulled||Originele batterij afkomstig uit een gedemonteerd toestel");
expect("pulled iPhone camera", option("Camera's aan de achterkant origineel pulled vervangen (originele camera's afkomstig uit een gedemonteerde iPhone)"), "Origineel pulled|Camera's aan de achterkant vervangen|Originele camera's afkomstig uit een gedemonteerde iPhone");
expect("Premium Soft OLED", option("Scherm vervangen Premium Soft OLED"), "Premium Soft OLED||Het alternatieve scherm. Premium Soft OLED biedt diepe zwarttinten, hoog contrast en bijna originele beeldkwaliteit voor een scherpe prijs");
expect("no quality named", option("Software herstellen"), "Software herstellen||");

for (const [typed, answer] of [["airpods", "airpods"], ["Air Pods Pro 2 batterij", "airpods"], ["AirPod", "airpods"], ["apple watch", "apple-watch"], ["Apple Watches", "apple-watch"], ["iWatch ultra scherm", "apple-watch"], ["iphone air", null], ["ipad air", null], ["apple", null], ["galaxy watch", null]] as const)
  expect(`not repaired: ${typed}`, notRepaired(typed), answer);

expect("Find N above Find X", orderSeries(["OPPO Find X", "OPPO Reno", "OPPO Find N"]), ["OPPO Find N", "OPPO Find X", "OPPO Reno"]);
expect("other series keep menu order", orderSeries(["Galaxy S", "Galaxy A"]), ["Galaxy S", "Galaxy A"]);

if (failures) {
  console.error(`\n${failures} model search check(s) failed`);
  process.exit(1);
}
console.log("\nAll model search checks passed");
