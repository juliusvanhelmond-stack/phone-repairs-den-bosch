/** The "Over ons" layout shows every word of the CMS story, in order, in both languages. */
import assert from "node:assert/strict";
import about from "../../src/content/over-ons.json";
import { storyParts } from "../../src/lib/about-story";

const words = (s: string) => s.toLowerCase().split(/\s+/).filter(Boolean).join(" ");
for (const story of [about.story, about.en.story]) {
  const shown = storyParts(story).flatMap((p) => [p.heading ?? "", ...p.paragraphs]).join(" ");
  assert.equal(words(shown), words(story));
}

assert.deepEqual(storyParts("Een.\n\nMijn passie begon.\n\nMEEKIJKEN MAG\n\nTwee.\ndrie.\n\nMijn passie blijft."), [
  { paragraphs: ["Een."] },
  { paragraphs: ["Mijn passie begon."] },
  { heading: "Meekijken mag", paragraphs: ["Twee. drie.", "Mijn passie blijft."] },
]);
console.log("About story test passed.");
