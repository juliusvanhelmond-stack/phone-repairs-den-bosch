/**
 * Device photos without their white background (client request 2026-12-16): the photo stage behind them is dark
 * in the dark theme. Runs after build-content.ts (predev/prebuild): writes `<photo>.cut.webp` next to each CMS or
 * own photo in public/ (git-ignored) and points the generated devices.json at it. The originals are never
 * touched; set CUTOUTS to false to show them again.
 */
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { GENERATED_DIR } from "./files";

const CUTOUTS = true;

/** Alpha mask: near-white pixels connected to the border become transparent; the anti-aliased rim fades out. */
function backgroundAlpha(rgb: Uint8Array | Buffer, width: number, height: number, channels: number): Uint8Array {
  const n = width * height;
  const lo = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const r = rgb[i * channels], g = rgb[i * channels + 1], b = rgb[i * channels + 2];
    lo[i] = Math.min(r, g, b);
    if (Math.max(r, g, b) - lo[i] > 24) lo[i] = 0; // coloured: never background
  }
  const bg = new Uint8Array(n);
  const stack: number[] = [];
  const seed = (i: number) => {
    if (!bg[i] && lo[i] > 232) {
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
    if (i < n - width) seed(i + width);
  }
  const alpha = new Uint8Array(n).fill(255);
  for (let i = 0; i < n; i++) {
    if (bg[i]) alpha[i] = 0;
    else {
      // Rim next to the background: light pixels fade out, so no white halo on a dark stage.
      const x = i % width;
      const touches = (x > 0 && bg[i - 1]) || (x < width - 1 && bg[i + 1]) || (i >= width && bg[i - width]) || (i < n - width && bg[i + width]);
      if (touches && lo[i] > 170) alpha[i] = Math.round(((255 - lo[i]) / 85) * 255);
    }
  }
  return alpha;
}

type Sharp = typeof import("sharp").default;

async function cutout(sharp: Sharp, publicPath: string): Promise<string | null> {
  const src = join(process.cwd(), "public", publicPath);
  if (!existsSync(src)) return null;
  const outPath = publicPath.replace(/\.[a-z0-9]+$/i, ".cut.webp");
  const out = join(process.cwd(), "public", outPath);
  if (existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs) return outPath;
  const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const alpha = backgroundAlpha(data, info.width, info.height, info.channels);
  const cleared = alpha.reduce((s, a) => s + (a === 0 ? 1 : 0), 0) / alpha.length;
  // Nothing to remove (photo on colour) or nearly everything (a white device on white): keep the original.
  if (cleared === 0 || cleared > 0.85) return null;
  await sharp(data, { raw: info }).joinChannel(Buffer.from(alpha), { raw: { width: info.width, height: info.height, channels: 1 } }).webp({ quality: 90, alphaQuality: 100 }).toFile(out);
  return outPath;
}

async function main() {
  // sharp comes with Next.js (it also optimises the images); the category tiles need its output.
  const sharp = await import("sharp").then((m) => m.default).catch(() => null);
  if (!sharp) throw new Error("sharp ontbreekt: nodig voor de foto's zonder witte achtergrond");
  const file = join(process.cwd(), GENERATED_DIR, "devices.json");
  const devices = JSON.parse(readFileSync(file, "utf8")) as { photo?: string }[];
  let done = 0;
  for (const d of devices) {
    // Icecat photos too, on the shop's instruction (2026-12-16).
    if (!d.photo || d.photo.endsWith(".cut.webp")) continue;
    try {
      const cut = await cutout(sharp, d.photo);
      if (cut) {
        d.photo = cut;
        done++;
      }
    } catch (e) {
      console.warn(`! geen uitsnede voor ${d.photo}: ${(e as Error).message}`);
    }
  }
  writeFileSync(file, JSON.stringify(devices, null, 2) + "\n");
  // The finder's category tiles (src/assets, imported as `<name>-cut.webp` in device-photo.tsx).
  for (const name of ["category-phone", "ipad", "iphone", "macbook"]) {
    const src = join(process.cwd(), "src/assets/devices", `${name}.jpg`);
    const out = join(process.cwd(), "src/assets/devices", `${name}-cut.webp`);
    if (existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs) continue;
    const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const alpha = backgroundAlpha(data, info.width, info.height, info.channels);
    await sharp(data, { raw: info }).joinChannel(Buffer.from(alpha), { raw: { width: info.width, height: info.height, channels: 1 } }).webp({ quality: 90, alphaQuality: 100 }).toFile(out);
  }
  console.log(`Foto's zonder witte achtergrond: ${done} van ${devices.length}`);
}

if (CUTOUTS) main();
