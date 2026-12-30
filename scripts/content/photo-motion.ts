/**
 * How each device photo may move at the top of its page (Martijn, 2026-12-30, after apple.com/nl/iphone-17e).
 * Runs after cutout-photos.ts and writes `motion` into the generated devices.json. Only finds where one real
 * photo can be parted into layers; no pixel is made or changed, and at rest the layers are the photo itself.
 * - pair: front and back of the device beside each other; `seam` is the edge of the one lying in front.
 * - laptop: `hinge` is the height where the lid meets the base.
 * - switch: `rails` are the edges between the console and its Joy-Cons.
 * - single: one device, or a photo that can't be parted: it moves as a whole.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import sharp from "sharp";
import type { DeviceModel, PhotoMotion } from "../../src/types/content";
import { GENERATED_DIR } from "./files";

/** Measured in the two photos (Icecat); the OLED and Lite photos have no loose Joy-Cons on the console. */
const RAILS: Record<string, [number, number]> = { "nintendo-switch": [0.1642, 0.835], "nintendo-switch-2": [0.165, 0.8369] };
/** Photos where the strongest edge is not the edge of a device (more than two devices, or text on the screen). */
const WHOLE = new Set(["honor-magic-7-pro", "oppo-a95-5g", "i-pad-mini-8-8-5-2026-a20-pro", "motorola-moto-g62", "galaxy-note-20", "galaxy-note-10-lite"]);
const SIZE = 600;

async function motionOf(d: DeviceModel): Promise<PhotoMotion> {
  const file = join(process.cwd(), "public", d.photo!);
  const meta = await sharp(file).metadata();
  // The cut-out of a small photo is enlarged: how sharp it is, is in the original beside it.
  const name = basename(file).replace(/(\.cut)?\.[a-z0-9]+$/i, "");
  const original = readdirSync(dirname(file)).find((f) => f.startsWith(`${name}.`) && !/\.(cut\.webp|share\.jpg)$/.test(f))!;
  const sharpHeight = (await sharp(join(dirname(file), original)).metadata()).height;
  const { data, info } = await sharp(file).resize(SIZE, SIZE, { fit: "inside", withoutEnlargement: true }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const solid = (x: number, y: number) => data[(y * w + x) * 4 + 3] > 128;
  const row = Array.from({ length: h }, (_, y) => { let n = 0; for (let x = 0; x < w; x++) n += +solid(x, y); return n; });
  const col = Array.from({ length: w }, (_, x) => { let n = 0; for (let y = 0; y < h; y++) n += +solid(x, y); return n; });
  const [y0, y1] = [row.findIndex((n) => n > 2), row.findLastIndex((n) => n > 2) + 1];
  const [x0, x1] = [col.findIndex((n) => n > 2), col.findLastIndex((n) => n > 2) + 1];
  const round = (n: number) => Math.round(n * 1e4) / 1e4;
  const base = {
    ratio: round(meta.width / meta.height),
    box: [x0 / w, y0 / h, x1 / w, y1 / h].map(round) as [number, number, number, number],
    height: Math.round(((y1 - y0) / h) * sharpHeight),
  };
  const single: PhotoMotion = { ...base, kind: "single" };
  if (y0 < 0 || x0 < 0) return { ...single, box: [0, 0, 1, 1] };
  if (RAILS[d.slug]) return { ...base, kind: "switch", rails: RAILS[d.slug] };
  const H = y1 - y0;

  if (d.categoryId === "laptop") {
    // Down from the lid: the first row that is wider (the base) or has a gap (a white base lost in the cut-out) is the hinge.
    const lid = row.slice(y0 + (H >> 2), y1 - (H >> 2)).sort((a, b) => a - b)[H >> 2];
    const y = row.findIndex((n, i) => i > y0 + H * 0.6 && (n > lid * 1.03 || n < lid * 0.8));
    return y < y1 - 2 ? { ...base, kind: "laptop", hinge: round(y / h) } : single;
  }

  if (d.categoryId === "console" || d.art === "phone-foldable" || d.art === "phone-flip" || WHOLE.has(d.slug)) return single;
  // The edge of the front device: one straight line over nearly its full height, a device's width from one side.
  const [lo, hi] = d.categoryId === "tablet" ? [0.6, 0.8] : [0.43, 0.53];
  const [r0, r1] = [y0 + Math.round(H * 0.14), y0 + Math.round(H * 0.86)];
  const px = (x: number, y: number, c: number) => { const i = (y * w + x) * 4; return (data[i + c] * data[i + 3]) / 255 + 255 - data[i + 3]; };
  const step = (x: number, y: number) => Math.max(...[0, 1, 2].map((c) => Math.abs(px(x + 1, y, c) - px(x, y, c))));
  let best = { score: 0, side: "right" as "left" | "right", x: 0 };
  for (const side of ["right", "left"] as const)
    for (let n = Math.round(lo * H); n <= hi * H; n++) {
      const x = side === "right" ? x1 - n : x0 + n;
      if (x - x0 < 0.06 * H || x1 - x < 0.06 * H || x < 3 || x > w - 4) continue;
      let hits = 0, sum = 0;
      for (let y = r0; y < r1; y++) {
        const g = Math.max(step(x - 2, y), step(x - 1, y), step(x, y));
        hits += +(g > 14);
        sum += g;
      }
      const score = (hits / (r1 - r0)) * 0.8 + Math.min(sum / (r1 - r0) / 60, 1) * 0.2;
      if (score > best.score) best = { score, side, x };
    }
  return best.score > 0.87 ? { ...base, kind: "pair", front: best.side, seam: round(best.x / w) } : single;
}

async function main() {
  const file = join(process.cwd(), GENERATED_DIR, "devices.json");
  const devices = JSON.parse(readFileSync(file, "utf8")) as DeviceModel[];
  const count: Record<string, number> = {};
  await Promise.all(
    devices.filter((d) => d.photo).map(async (d) => {
      d.motion = await motionOf(d);
      count[d.motion.kind] = (count[d.motion.kind] ?? 0) + 1;
    }),
  );
  writeFileSync(file, JSON.stringify(devices, null, 2) + "\n");
  console.log(`Beweging per toestelfoto: ${Object.entries(count).map(([k, n]) => `${n} ${k}`).join(", ")}`);
}

main();
