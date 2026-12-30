/**
 * Device photos without their white background (client request 2026-12-16): the photo stage behind them is dark
 * in the dark theme. Runs after build-content.ts (predev/prebuild): writes `<photo>.cut.webp` next to each CMS or
 * own photo in public/ (git-ignored) and points the generated devices.json at it. The originals are never
 * touched; set CUTOUTS to false to show them again.
 */
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { DeviceModel } from "../../src/types/content";
import { GENERATED_DIR } from "./files";

const CUTOUTS = true;

/** Small photos are enlarged first, so the edge of the device is smooth and not a staircase. */
const WORK_HEIGHT = 640;

/**
 * White devices whose back runs into the white background: cut out along the straight lines around them. Per
 * photo the areas (left, top, right, bottom, as a part of the photo) that each hold one convex shape.
 * shortcut: chosen by eye, a new photo of a white device the shop uploads may need a line here.
 */
const WHOLE_PHOTO: [number, number, number, number][] = [[0, 0, 1, 1]];
const WHITE_DEVICES: Record<string, [number, number, number, number][]> = {
  "vivo-x500-pro-max": WHOLE_PHOTO,
  "ipad-pro-2022-13-m2": WHOLE_PHOTO,
  "ipad-pro-2022-11-m2": WHOLE_PHOTO,
  "i-pad-11-11-2025-a16": WHOLE_PHOTO,
  "galaxy-tab-s11-ultra": WHOLE_PHOTO,
  "galaxy-tab-s10-ultra": WHOLE_PHOTO,
  "galaxy-tab-s9-ultra": WHOLE_PHOTO,
  "galaxy-tab-s8": WHOLE_PHOTO,
  "galaxy-tab-a9-plus": WHOLE_PHOTO,
  "realme-14-5g": WHOLE_PHOTO,
  "galaxy-z-flip-7-fe": [[0, 0, 0.455, 0.8], [0.25, 0.33, 0.7, 0.83], [0.25, 0.7, 1, 1]],
};
/** Photos that come without background but still have white corners. */
const WHITE_CORNERS = new Set(["motorola-moto-g67", "motorola-moto-g77"]);

/** Near-white pixels connected to the border of the photo (`light` and up, no colour). */
function flood(lo: Uint8Array, width: number, height: number, light: number): Uint8Array {
  const bg = new Uint8Array(lo.length);
  const stack: number[] = [];
  const seed = (i: number) => {
    if (!bg[i] && lo[i] >= light) {
      bg[i] = 1;
      stack.push(i);
    }
  };
  for (let x = 0; x < width; x++) {
    seed(x);
    seed((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    seed(y * width);
    seed(y * width + width - 1);
  }
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % width;
    if (x > 0) seed(i - 1);
    if (x < width - 1) seed(i + 1);
    if (i >= width) seed(i - width);
    if (i < lo.length - width) seed(i + width);
  }
  return bg;
}

/** 1 for every pixel that has device on both sides, in its row and in its column: a white back is part of the device. */
function filled(on: Uint8Array, width: number, height: number): Uint8Array {
  const out = new Uint8Array(on.length);
  for (let y = 0; y < height; y++) {
    const row = on.subarray(y * width, (y + 1) * width);
    const a = row.indexOf(1);
    if (a >= 0) out.fill(1, y * width + a, y * width + row.lastIndexOf(1) + 1);
  }
  for (let x = 0; x < width; x++) {
    let a = 0, b = height - 1;
    while (a < height && !on[a * width + x]) a++;
    while (b > a && !on[b * width + x]) b--;
    for (let y = 0; y < height; y++) if (y < a || y > b) out[y * width + x] = 0;
  }
  return out;
}

/** Everything inside the tightest straight-edged outline around the pixels of one area. */
function convex(on: Uint8Array, out: Uint8Array, width: number, height: number, area: [number, number, number, number]) {
  const [l, t, r, b] = area.map((v, i) => Math.round(v * (i % 2 ? height : width)));
  const points: [number, number][] = [];
  for (let y = t; y < b; y++) {
    const row = on.subarray(y * width + l, y * width + r);
    const a = row.indexOf(1);
    if (a >= 0) points.push([l + a, y], [l + row.lastIndexOf(1), y]);
  }
  /** Left (side 1) or right (side -1) edge per row. */
  const edge = (side: 1 | -1) => {
    const chain: [number, number][] = [];
    for (const p of points.filter((_, i) => i % 2 === (side === 1 ? 0 : 1))) {
      while (chain.length > 1) {
        const [q, o] = [chain[chain.length - 1], chain[chain.length - 2]];
        if (((q[0] - o[0]) * (p[1] - o[1]) - (p[0] - o[0]) * (q[1] - o[1])) * side >= 0) chain.pop();
        else break;
      }
      chain.push(p);
    }
    const at = new Map<number, number>();
    for (let k = 1; k < chain.length; k++) {
      const [[x0, y0], [x1, y1]] = [chain[k - 1], chain[k]];
      for (let y = y0; y <= y1; y++) at.set(y, x0 + ((x1 - x0) * (y - y0)) / (y1 - y0));
    }
    return at;
  };
  const [left, right] = [edge(1), edge(-1)];
  for (const [y, x] of left) out.fill(1, y * width + Math.ceil(x), y * width + Math.floor(right.get(y)!) + 1);
}

/** Removes loose specks of JPEG noise around the device. */
function withoutSpecks(on: Uint8Array, width: number, min: number): Uint8Array {
  const out = new Uint8Array(on.length);
  const seen = new Uint8Array(on.length);
  for (let s = 0; s < on.length; s++) {
    if (!on[s] || seen[s]) continue;
    const part = [s];
    seen[s] = 1;
    for (let k = 0; k < part.length; k++) {
      const i = part[k], x = i % width;
      for (const j of [x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1, i - width, i + width])
        if (j >= 0 && j < on.length && on[j] && !seen[j]) {
          seen[j] = 1;
          part.push(j);
        }
    }
    if (part.length >= min) for (const i of part) out[i] = 1;
  }
  return out;
}

type Sharp = typeof import("sharp").default;

/** Phones, tablets and MacBooks standing straight: everything between their edges is device. */
const isUpright = (d: DeviceModel) => d.categoryId !== "console" && d.art !== "phone-foldable" && d.art !== "phone-flip";

async function cutout(sharp: Sharp, publicPath: string, slug: string, upright: boolean): Promise<string | null> {
  const src = join(process.cwd(), "public", publicPath);
  if (!existsSync(src)) return null;
  const outPath = publicPath.replace(/\.[a-z0-9]+$/i, ".cut.webp");
  const out = join(process.cwd(), "public", outPath);
  if (existsSync(out) && statSync(out).mtimeMs >= Math.max(statSync(src).mtimeMs, statSync(__filename).mtimeMs)) return outPath;
  const done = await cutoutImage(sharp, src, upright, slug);
  if (!done) return null;
  await done.toFile(out);
  return outPath;
}

/** Straight sides of the device: noise between them and the border of a tightly cropped photo is background. */
function sides(lo: Uint8Array, width: number, height: number, reach: number): [number, number, number, number] {
  const col = (x: number) => { let n = 0; for (let y = 0; y < height; y++) n += +(lo[y * width + x] < 225); return n > height * 0.3; };
  const row = (y: number) => { let n = 0; for (let x = 0; x < width; x++) n += +(lo[y * width + x] < 225); return n > width * 0.3; };
  const find = (from: number, step: number, hit: (i: number) => boolean) => {
    for (let k = 0; k <= reach; k++) if (hit(from + k * step)) return from + k * step;
    return from;
  };
  return [find(0, 1, col), find(0, 1, row), find(width - 1, -1, col), find(height - 1, -1, row)];
}

/**
 * The outermost pixels hold some of the white behind the device. Each gets the colour of the darkest pixel just
 * inside it, and is as see-through as it is lighter than that one: no white line on a dark page.
 */
function rim(data: Buffer, channels: number, lo: Uint8Array, on: Uint8Array, width: number, height: number, reach: number): Uint8Array {
  const alpha = on.map((a) => a * 255);
  const depth = new Uint8Array(on.length);
  let edge: number[] = [];
  const next = (i: number) => {
    const x = i % width;
    return [x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1, i - width, i + width];
  };
  for (let i = 0; i < on.length; i++) if (on[i] && next(i).some((j) => j < 0 || j >= on.length || !on[j])) { depth[i] = 1; edge.push(i); }
  const all: number[] = [];
  for (let d = 2; edge.length; d++) {
    all.push(...edge);
    if (d > reach) break;
    const deeper: number[] = [];
    for (const i of edge) for (const j of next(i)) if (j >= 0 && j < on.length && on[j] && !depth[j]) { depth[j] = d; deeper.push(j); }
    edge = deeper;
  }
  const source = Buffer.from(data);
  for (const i of all) {
    const x = i % width, y = (i - x) / width;
    let dark = i;
    for (let v = Math.max(0, y - reach); v <= Math.min(height - 1, y + reach); v++)
      for (let u = Math.max(0, x - reach); u <= Math.min(width - 1, x + reach); u++) {
        const j = v * width + u;
        if (on[j] && (!depth[j] || depth[j] > depth[i]) && lo[j] < lo[dark]) dark = j;
      }
    // A grey or coloured frame is the device's own, only light pixels are the white behind it.
    const white = Math.max(0, Math.min(1, (lo[i] - 170) / 50));
    if (!white || lo[dark] > lo[i] - 12) continue;
    alpha[i] = 255 * (1 - white * (1 - (255 - lo[i]) / (255 - lo[dark])));
    for (let c = 0; c < channels; c++) data[i * channels + c] = source[i * channels + c] * (1 - white) + source[dark * channels + c] * white;
  }
  return alpha;
}

const blurred = (sharp: Sharp, on: Uint8Array, width: number, height: number, sigma: number) =>
  sharp(Buffer.from(on.map((a) => a * 255)), { raw: { width, height, channels: 1 } }).blur(sigma).extractChannel(0).raw().toBuffer();

async function cutoutImage(sharp: Sharp, src: string, upright: boolean, slug = "") {
  const meta = await sharp(src).metadata();
  // Already without background.
  if (meta.hasAlpha && !WHITE_CORNERS.has(slug)) {
    const alpha = await sharp(src).ensureAlpha().extractChannel(3).raw().toBuffer();
    if (alpha.filter((a) => a < 10).length > alpha.length * 0.05) return null;
  }
  const scale = Math.max(1, WORK_HEIGHT / meta.height!);
  const { data, info } = await sharp(src).flatten({ background: "#fff" }).resize({ height: Math.round(meta.height! * scale), kernel: "cubic" }).removeAlpha().toColourspace("srgb").raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const n = width * height;
  const lo = new Uint8Array(n);
  const least = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const r = data[i * channels], g = data[i * channels + 1], b = data[i * channels + 2];
    lo[i] = least[i] = Math.min(r, g, b);
    if (Math.max(r, g, b) - lo[i] > 24) lo[i] = 0; // coloured: never background
  }
  const loose = flood(lo, width, height, 233);
  const cleared = loose.reduce((s, a) => s + a, 0) / n;
  // Nothing to remove (photo on colour) or nearly everything (a white device on white): keep the original.
  if (cleared === 0 || cleared > 0.85) return null;
  const strict = flood(lo, width, height, 253);
  let on = withoutSpecks(loose.map((a) => 1 - a), width, n * 0.0005);
  if (WHITE_DEVICES[slug]) {
    const seen = withoutSpecks(flood(lo, width, height, 246).map((a) => 1 - a), width, n * 0.0005);
    on = new Uint8Array(n);
    for (const area of WHITE_DEVICES[slug]) convex(seen, on, width, height, area);
  } else if (upright) {
    const [x0, y0, x1, y1] = scale > 1.3 ? sides(lo, width, height, Math.round(4 * scale)) : [0, 0, width - 1, height - 1];
    on = on.map((a, i) => (i % width < x0 || i % width > x1 || i < y0 * width || i >= (y1 + 1) * width ? 0 : a));
    // Light parts of the device that the background ran into: back when they lie inside its outline.
    const inside = filled(on, width, height);
    if (scale === 1) convex(on, inside, width, height, WHOLE_PHOTO[0]);
    on = on.map((a, i) => a || (inside[i] && !strict[i] ? 1 : 0));
  }
  on = withoutSpecks(on, width, n * 0.0005);
  // Takes the notches out of the outline; rounded corners and an S Pen are much larger than this.
  const smooth = await blurred(sharp, on, width, height, Math.max(2, scale * 1.1));
  on = on.map((_, i) => +(smooth[i] > 127));
  const edge = rim(data, channels, least, on, width, height, Math.round(2.5 * scale));
  const soft = await blurred(sharp, on, width, height, Math.max(0.6, scale * 0.6));
  const alpha = Buffer.alloc(n);
  for (let i = 0; i < n; i++) alpha[i] = Math.min(edge[i], Math.max(0, (soft[i] - 128) * 3));
  return sharp(data, { raw: info }).joinChannel(alpha, { raw: { width, height, channels: 1 } }).webp({ quality: 90, alphaQuality: 100 });
}

async function main() {
  // sharp comes with Next.js (it also optimises the images); the category tiles need its output.
  const sharp = await import("sharp").then((m) => m.default).catch(() => null);
  if (!sharp) throw new Error("sharp ontbreekt: nodig voor de foto's zonder witte achtergrond");
  const file = join(process.cwd(), GENERATED_DIR, "devices.json");
  const devices = JSON.parse(readFileSync(file, "utf8")) as DeviceModel[];
  let done = 0;
  const todo = devices.filter((d) => d.photo && !d.photo.endsWith(".cut.webp"));
  const work = async () => {
    for (let d = todo.pop(); d; d = todo.pop()) {
      try {
        // Icecat photos too, on the shop's instruction (2026-12-16).
        const cut = await cutout(sharp, d.photo!, d.slug, isUpright(d));
        if (cut) {
          d.photo = cut;
          done++;
        }
      } catch (e) {
        console.warn(`! geen uitsnede voor ${d.photo}: ${(e as Error).message}`);
      }
    }
  };
  await Promise.all(Array.from({ length: 8 }, work));
  writeFileSync(file, JSON.stringify(devices, null, 2) + "\n");
  // The finder's category tiles (src/assets, imported as `<name>-cut.webp` in device-photo.tsx).
  for (const name of ["category-phone", "ipad", "iphone", "macbook"]) {
    const src = join(process.cwd(), "src/assets/devices", `${name}.jpg`);
    const out = join(process.cwd(), "src/assets/devices", `${name}-cut.webp`);
    if (existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs) continue;
    await (await cutoutImage(sharp, src, true))?.toFile(out);
  }
  console.log(`Foto's zonder witte achtergrond: ${done} van ${devices.length}`);
}

if (CUTOUTS) main();
