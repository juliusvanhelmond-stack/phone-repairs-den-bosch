/** Phone numbers in the forms: every usual way of writing is accepted, typing errors are not. */
import assert from "node:assert/strict";
import { isPhone } from "../../src/lib/phone";

for (const ok of ["0612345678", "06 12345678", "06-12345678", "06.12.34.56.78", "(073) 822 0013", "073/8220013", "073 822 0013", "+31 (0)6 12345678", "+31612345678", "0031 6 12345678", "+32 470 12 34 56", "0049 1512 3456789"])
  assert.ok(isPhone(ok), ok);
for (const bad of ["", "06 1234567", "06 123456789", "12345678", "06-1234567a", "+31 6 1234567", "00000000000"]) assert.ok(!isPhone(bad), bad);
console.log("Phone test passed.");
