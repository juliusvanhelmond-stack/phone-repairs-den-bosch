/**
 * Writes the CMS switch `waterschade: true` into every price row that resolves to the water damage repair and has
 * no switch yet (client request 2026-12-11), so a CMS save keeps the badge. Idempotent: run it again after merging
 * CMS edits. Usage: npx tsx scripts/content/add-water-badge.ts
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { repairForLabel } from "../migration/wordpress/devices";
import { ACCESSORY, AUTO } from "./devices";

const dir = join(__dirname, "../../src/content/toestellen");
let files = 0;
let rows = 0;
for (const f of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
  const path = join(dir, f);
  const text = readFileSync(path, "utf8");
  const data = JSON.parse(text);
  let changed = false;
  for (const p of data.prices ?? []) {
    if (p.waterschade !== undefined || p.repairId === ACCESSORY) continue;
    const repairId = p.repairId === AUTO || !p.repairId ? repairForLabel(String(p.label ?? "").trim()) : p.repairId;
    if (repairId !== "waterschade") continue;
    // Keep the key order of the CMS: right after softOled.
    const entries = Object.entries(p);
    const at = entries.findIndex(([k]) => k === "softOled");
    entries.splice(at === -1 ? entries.length : at + 1, 0, ["waterschade", true]);
    Object.keys(p).forEach((k) => delete p[k]);
    Object.assign(p, Object.fromEntries(entries));
    changed = true;
    rows++;
  }
  if (changed) {
    writeFileSync(path, JSON.stringify(data, null, 2) + (text.endsWith("\n") ? "\n" : ""));
    files++;
  }
}
console.log(`waterschade: ${rows} rows in ${files} files`);
