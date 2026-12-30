/** Headings of a blog post never skip a level. */
import assert from "node:assert/strict";
import { headingLevels } from "../content/heading-levels";

const levels = (input: number[]) =>
  [...headingLevels(input.map((l) => `<h${l}>a</h${l}>`).join("")).matchAll(/<h(\d)>a<\/h(\d)>/g)].map((m) => {
    assert.equal(m[1], m[2]);
    return Number(m[1]);
  });
assert.deepEqual(levels([3, 3, 4]), [2, 2, 3]);
assert.deepEqual(levels([2, 4, 3, 3]), [2, 3, 3, 3]);
assert.deepEqual(levels([2, 4, 2, 4, 4]), [2, 3, 2, 3, 3]);
assert.deepEqual(levels([2, 3, 4, 2]), [2, 3, 4, 2]);
console.log("Heading level test passed.");
