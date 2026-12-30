/**
 * Light versions of the shop's pictures, made before every build next to the originals (git-ignored):
 * - pictures in blog posts: WebP in two widths, with their size in the HTML (no jumping text);
 * - a 640x360 WebP of the first picture for the blog overview;
 * - a 1200x630 JPEG share image per blog post and per device photo, which WhatsApp and Facebook accept.
 * - a small WebP per client logo on the homepage.
 * Runs after cutout-photos.ts. The originals keep their address; a picture that cannot be read stays as it is.
 */
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import clientsJson from "../../src/data/clients.json";
import { smallLogo } from "../../src/lib/small-logo";
import { GENERATED_DIR } from "./files";

const WIDTHS = [800, 1600];
const file = (publicPath: string) => join(process.cwd(), "public", decodeURI(publicPath));
const fresh = (out: string, src: string) => existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs;
const variant = (src: string, ext: string) => src.replace(/(\.cut)?\.[a-z0-9]+$/i, ext);

async function share(src: string, height: number): Promise<string | undefined> {
  const out = variant(src, ".share.jpg");
  try {
    if (!fresh(file(out), file(src))) {
      const photo = await sharp(file(src)).resize({ width: 1200, height, fit: "inside" }).toBuffer();
      await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#fff" } })
        .composite([{ input: photo, gravity: "centre" }])
        .jpeg({ quality: 78, mozjpeg: true })
        .toFile(file(out));
    }
    return out;
  } catch (e) {
    console.warn(`! geen deelafbeelding voor ${src}: ${(e as Error).message}`);
  }
}

/** Small 16:9 picture for the blog overview; a very wide one (a comparison table) keeps its sides. */
async function card(src: string): Promise<string | undefined> {
  const out = variant(src, ".w640x360.webp");
  try {
    if (!fresh(file(out), file(src))) {
      const { width, height } = await sharp(file(src)).metadata();
      await sharp(file(src)).resize({ width: 640, height: 360, fit: width / height > 2 ? "contain" : "cover", background: "#fff" }).webp({ quality: 76 }).toFile(file(out));
    }
    return out;
  } catch (e) {
    console.warn(`! geen kleine afbeelding voor ${src}: ${(e as Error).message}`);
  }
}

async function light(tag: string, first: boolean): Promise<string> {
  const src = /\ssrc="(\/[^"]+\.(?:png|jpe?g|webp))"/i.exec(tag)?.[1];
  // Run by hand on files that are already done.
  if (!src || tag.includes("srcset") || !existsSync(file(src))) return tag;
  try {
    const { width, height } = await sharp(file(src)).metadata();
    const widths = [...new Set(WIDTHS.map((w) => Math.min(w, width)))];
    const set = await Promise.all(
      widths.map(async (w) => {
        const out = variant(src, `.w${w}.webp`);
        if (!fresh(file(out), file(src))) await sharp(file(src)).resize({ width: w }).webp({ quality: 80 }).toFile(file(out));
        return `${out} ${w}w`;
      }),
    );
    const load = first ? 'fetchpriority="high"' : 'loading="lazy"';
    return tag
      .replace(`src="${src}"`, `src="${set[0].split(" ")[0]}" srcset="${set.join(", ")}" sizes="(min-width: 768px) 45rem, 92vw" width="${width}" height="${height}" ${load} decoding="async"`);
  } catch (e) {
    console.warn(`! geen lichte versie van ${src}: ${(e as Error).message}`);
    return tag;
  }
}

type Post = { bodyHtml?: string; shareImage?: string; cardImage?: string };
async function lightPost(post: Post) {
  const parts = (post.bodyHtml ?? "").split(/(<img [^>]*>)/);
  const src = /\ssrc="(\/[^"]+)"/.exec(parts[1] ?? "")?.[1];
  if (src && !post.shareImage) post.shareImage = await share(src, 630);
  if (src && !post.cardImage) post.cardImage = await card(src);
  post.bodyHtml = (await Promise.all(parts.map((p, i) => (i % 2 ? light(p, i === 1) : p)))).join("");
}

async function main() {
  const load = (name: string) => JSON.parse(readFileSync(join(process.cwd(), GENERATED_DIR, name), "utf8"));
  const save = (name: string, data: unknown) => writeFileSync(join(process.cwd(), GENERATED_DIR, name), JSON.stringify(data, null, 2) + "\n");
  const [blog, blogEn, devices] = [load("blog.json") as Post[], load("blog-en.json") as Record<string, Post>, load("devices.json") as { photo?: string; shareImage?: string }[]];
  // Dutch first: an English post often shows the same picture, which then exists already.
  await Promise.all(blog.map(lightPost));
  await Promise.all(Object.values(blogEn).map(lightPost));
  await Promise.all(devices.map(async (d) => { if (d.photo) d.shareImage = await share(d.photo, 560); }));
  // Client logos of the homepage: at most 192x64 on screen, twice that for sharp screens.
  await Promise.all(
    clientsJson.clients.map(async ({ src }) => {
      const out = smallLogo(src);
      if (!fresh(file(out), file(src))) await sharp(file(src)).resize({ width: 384, height: 128, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toFile(file(out));
    }),
  );
  save("blog.json", blog);
  save("blog-en.json", blogEn);
  save("devices.json", devices);
  console.log(`Lichte afbeeldingen: ${blog.length} blogs, ${devices.filter((d) => d.shareImage).length} deelafbeeldingen van toestellen`);
}

main();
