/**
 * Writes the CMS switch `originalPulled: true` (and `original: false`, so the row shows "Origineel pulled" and not
 * both badges) into every price row whose label says "pulled" and has no switch yet (client request 2026-12-20).
 * Idempotent: run it again after merging CMS edits. Usage: npx tsx scripts/content/add-pulled-badge.ts
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(__dirname, "../../src/content/toestellen");
let files = 0;
let rows = 0;
for (const f of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
  const path = join(dir, f);
  const text = readFileSync(path, "utf8");
  const data = JSON.parse(text);
  let changed = false;
  for (const p of data.prices ?? []) {
    if (p.originalPulled || !/\bpulled\b/i.test(String(p.label ?? ""))) continue;
    p.original = false;
    p.originalPulled = true;
    changed = true;
    rows++;
  }
  if (changed) {
    writeFileSync(path, JSON.stringify(data, null, 2) + (text.endsWith("\n") ? "\n" : ""));
    files++;
  }
}
console.log(`pulled badge: ${rows} rows in ${files} files`);
