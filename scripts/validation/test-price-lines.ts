/** The spoken prices against the real price lists: no lens price as camera price, "vanaf" where the shop says so, old Apple addresses. */
import assert from "node:assert/strict";
import { blogPosts, devices, devicesForBrand, englishContent, faqs, getPriceList, landingPages, localizeBlog, oppoText } from "../../src/lib/catalog";
import { resolveLegacyTarget } from "../../src/lib/legacy-targets";
import { brandIntro, popularPrices, priceLines, tilePrice } from "../../src/lib/price-lines";
import { hoursText } from "../../src/lib/text-hours";
import { withPrices } from "../../src/lib/text-prices";
import { APPLE_BATTERY_PAGE, APPLE_SCREEN_PAGE, badgeLinks } from "../../src/lib/utils";

let cameras = 0;
for (const device of devices) {
  const rows = getPriceList(device.id)?.rows ?? [];
  for (const line of priceLines(device, "nl")) {
    const cheapest = rows.filter((r) => r.repairId === line.repairId && r.amount === line.from);
    if (line.repairId === "camera-repareren") {
      cameras++;
      assert(cheapest.some((r) => !/lens|lenzen|cameraglas/i.test(r.label)), `${device.id}: camera price ${line.price} is a lens price`);
    }
    if (cheapest.length === 1 && /vanafprijs/i.test(cheapest[0].label)) assert.match(line.price, /^vanaf /, `${device.id}: ${line.label}`);
  }
}
assert(cameras > 100);
assert(popularPrices("camera-repareren", "nl").length >= 6);

// One price per tile: a foldable with two screens shows the cheaper one.
const byId = (slug: string) => devices.find((d) => d.slug === slug)!;
for (const device of devices.filter((d) => d.art === "phone-foldable" || d.art === "phone-flip")) {
  const screens = priceLines(device, "nl").filter((l) => /^(Buiten|Binnen)scherm$/.test(l.short));
  if (screens.length < 2) continue;
  const tile = tilePrice(device, "nl")!;
  assert.equal(tile.label, "Scherm vanaf", device.id);
  assert.equal(Number(tile.amount.replace(/\D/g, "")), Math.min(...screens.map((l) => l.from)), device.id);
}
assert.equal(tilePrice(byId("iphone-duo"), "en")?.label, "Screen from");

// The text Martijn chose; no 30 minutes for tablets and laptops, no price promise when every price is on request.
assert.equal(
  brandIntro(devicesForBrand("apple", "smartphone"), "iPhone", "nl"),
  "Is je iPhone kapot? Ik repareer hem terwijl je meekijkt, en meestal is hij binnen 30 minuten klaar. Kies hieronder je model en zie meteen wat de reparatie kost.",
);
for (const locale of ["nl", "en"] as const) {
  assert.doesNotMatch(brandIntro(devicesForBrand("apple", "laptop"), "MacBook", locale), /30/);
  assert.match(brandIntro(devicesForBrand("samsung"), "Samsung", locale), /een telefoon is|a phone is/);
  assert.doesNotMatch(brandIntro([{ ...byId("iphone-15"), id: "zonder-prijs" }], "iPhone", locale), /kost|costs/);
}

const has = { device: () => false, brand: () => true, blogPost: () => true, page: () => true };
assert.equal(resolveLegacyTarget("/reparaties/apple/ipad-9-2021", has), "/ipad-reparatie-den-bosch");
assert.equal(resolveLegacyTarget("/reparaties/apple/mac-book-air", has), "/macbook-reparatie-den-bosch");
assert.equal(resolveLegacyTarget("/reparaties/apple/iphone-8", has), "/iphone-reparatie-den-bosch");
assert.equal(resolveLegacyTarget("/reparaties/samsung/weg", has), "/reparaties/samsung");

// Opening hours in texts follow the CMS (Martijn, 2026-12-30): closed days are left out, equal days are joined.
const week = (closes: (string | null)[]) => ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag", "Zondag"].map((nl, i) => ({ nl, closed: closes[i] === null, closes: closes[i] ?? "" }));
assert.equal(hoursText(week(["20:00", "20:00", "20:00", "20:00", null, "17:00", "17:00"])), "van maandag tot en met donderdag tot 20:00 uur, op zaterdag en zondag tot 17:00 uur");
assert.equal(hoursText(week(["20:00", "20:00", "20:00", "20:00", "17:00", "17:00", "17:00"])), "van maandag tot en met donderdag tot 20:00 uur, van vrijdag tot en met zondag tot 17:00 uur");
assert.equal(hoursText(week(["20:00", null, "20:00", "20:00", "20:00", "20:00", "17:00"])), "op maandag tot 20:00 uur, van woensdag tot en met zaterdag tot 20:00 uur, op zondag tot 17:00 uur");

console.log(`Price lines test passed (${cameras} camera prices).`);

// Amounts in running text follow the price lists; an unknown source falls back to the typed amount.
const waterRows = landingPages.find((p) => p.id === "waterschade-reparatie-phone-repairs")!.sections.flatMap((s) => s.prices);
const cheapestWater = Math.min(...waterRows.map((r) => Number(r.price.replace(/\D/g, ""))));
assert.deepEqual(withPrices(["vanaf {prijs:waterschade|€1}.", "{prijs:bestaat-niet|€1}"]), [`vanaf €${cheapestWater}.`, "€1"]);
// Each device type in the rate table has its own code (used in the blog post about water resistance).
const waterCodes = ["telefoon", "foldable", "tablet", "macbook", "switch"].map((k) => `{prijs:waterschade-${k}|?}`);
assert.deepEqual(withPrices(waterCodes).sort(), waterRows.map((r) => r.price).sort());
assert.deepEqual(withPrices(["kost € 12,50 of €\u00a015", "in €"]), ["kost €12,50 of €15", "in €"]);
assert.doesNotMatch(JSON.stringify([faqs, landingPages, oppoText, blogPosts, blogPosts.map((p) => localizeBlog(p, "en")), englishContent]), /\{(prijs:|openingstijden)/);

// Badges "Origineel Apple" and "Origineel Apple pulled": screens and batteries go to their own page, other parts and refurbished screens do not.
const badgeRow = { repairId: "scherm-vervangen", label: "Scherm vervangen", original: true, links: [{ text: "origineel Apple service pack", href: "/iphone-onderdelen-kalibreren" }] };
const iphone = { brandId: "apple", categoryId: "smartphone" };
assert.equal(badgeLinks(badgeRow, iphone).original, APPLE_SCREEN_PAGE);
assert.equal(badgeLinks({ ...badgeRow, original: false, originalPulled: true }, iphone).originalPulled, APPLE_SCREEN_PAGE);
const battery = badgeLinks({ ...badgeRow, repairId: "batterij-vervangen", originalPulled: true, premiumBattery: true }, iphone);
assert.deepEqual([battery.original, battery.originalPulled, battery.premiumBattery], [APPLE_BATTERY_PAGE, APPLE_BATTERY_PAGE, "/iphone-batterij-vervanging"]);
assert.equal(badgeLinks({ ...badgeRow, repairId: "camera-repareren" }, iphone).original, "/iphone-onderdelen-kalibreren");
assert.equal(badgeLinks({ ...badgeRow, label: "Scherm unit vervangen origineel refurbished", links: [] }, { brandId: "apple", categoryId: "laptop" }).original, "/iphone-onderdelen-kalibreren");
assert.equal(badgeLinks({ ...badgeRow, links: [] }, { brandId: "samsung", categoryId: "smartphone" }).original, "/originele-onderdelen-phone-repairs");
for (const page of [APPLE_SCREEN_PAGE, APPLE_BATTERY_PAGE]) assert(landingPages.some((p) => p.path === page), `the badges need ${page}`);
