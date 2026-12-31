import assert from "node:assert/strict";
import { splitHeading, tidy } from "@/lib/utils";

assert.equal(tidy("iPhone 15 Pro Max reparatie"), "iPhone 15\u00a0Pro\u00a0Max reparatie");
assert.equal(tidy("Galaxy S24 Ultra in Den Bosch"), "Galaxy S24\u00a0Ultra in Den\u00a0Bosch");
assert.equal(tidy("Reparatie 3-5 werkdagen"), "Reparatie 3\u2060-\u20605 werkdagen");
assert.equal(tidy("Air en Pro, 30 minuten"), "Air en Pro, 30 minuten");
assert.equal(tidy("Tot 20 uur via E-mail"), "Tot 20\u00a0uur via E-\u2060mail");
assert.equal(tidy(undefined), undefined);

const heading = { title: 'Premium batterij: "Onbekend onderdeel"', text: "Dit is de beste batterij. Echt." };
assert.deepEqual(splitHeading(`${heading.title}\n${heading.text}`), heading);
assert.deepEqual(splitHeading(`**${heading.title}** \n\n${heading.text}`), heading);
for (const plain of [
  "Gewone alinea zonder regeleinde.",
  "Ploossche Hof 13\n5233 HA Den Bosch",
  "Toestellen worden geleverd op marge factuur. \nGeen btw-aftrek mogelijk.",
  "Het openen van een toestel kan invloed hebben op\nde waterbestendigheid.",
  "Een eerste regel die veel te lang is om nog als een kort kopje te gelden\nMet tekst.",
])
  assert.deepEqual(splitHeading(plain), { text: plain });
console.log("tidy: ok");
