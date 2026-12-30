import assert from "node:assert/strict";
import { checkmarksHtml } from "@/components/ui/linked-text";
import { tidy } from "@/lib/utils";

assert.equal(tidy("iPhone 15 Pro Max reparatie"), "iPhone 15\u00a0Pro\u00a0Max reparatie");
assert.equal(tidy("Galaxy S24 Ultra in Den Bosch"), "Galaxy S24\u00a0Ultra in Den\u00a0Bosch");
assert.equal(tidy("Reparatie 3-5 werkdagen"), "Reparatie 3\u2060-\u20605 werkdagen");
assert.equal(tidy("Air en Pro, 30 minuten"), "Air en Pro, 30 minuten");
assert.equal(tidy("Tot 20 uur via E-mail"), "Tot 20\u00a0uur via E-\u2060mail");
assert.equal(tidy(undefined), undefined);
assert.equal(
  checkmarksHtml('<img alt="Moederbordreparatie">Moederbordreparaties'),
  '<img alt="Moederbordreparatie"><span class="whitespace-nowrap">Moederbordreparaties</span>',
);
console.log("tidy: ok");
