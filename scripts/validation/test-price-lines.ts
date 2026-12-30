/** The spoken prices against the real price lists: no lens price as camera price, "vanaf" where the shop says so, old Apple addresses. */
import assert from "node:assert/strict";
import { devices, getPriceList } from "../../src/lib/catalog";
import { resolveLegacyTarget } from "../../src/lib/legacy-targets";
import { popularPrices, priceLines } from "../../src/lib/price-lines";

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

const has = { device: () => false, brand: () => true, blogPost: () => true, page: () => true };
assert.equal(resolveLegacyTarget("/reparaties/apple/ipad-9-2021", has), "/ipad-reparatie-den-bosch");
assert.equal(resolveLegacyTarget("/reparaties/apple/mac-book-air", has), "/macbook-reparatie-den-bosch");
assert.equal(resolveLegacyTarget("/reparaties/apple/iphone-8", has), "/iphone-reparatie-den-bosch");
assert.equal(resolveLegacyTarget("/reparaties/samsung/weg", has), "/reparaties/samsung");
console.log(`Price lines test passed (${cameras} camera prices).`);
