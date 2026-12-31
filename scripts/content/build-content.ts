/**
 * Content build step (runs before dev, build and the checks): merges the CMS files under
 * src/content/ into the generated JSON the site reads (src/data/generated/, git-ignored).
 *
 * - pages/*.json → landing-pages.json: Keystatic stores empty optional fields as "" / empty
 *   objects; they are dropped here. A page made in the CMS without a source gets its own
 *   future URL as source ("owner-confirmed": written by the shop or its agency).
 * - seo/*.json → seo-overrides.json: title/description per URL path.
 * - announcement.json → announcement.json: the announcement bar, or null when switched off.
 * - accessoires/*.json → accessories.json: articles the shop sells (client request 2026-12-02), as typed.
 * - juridisch/*.md → legal.json: privacy statement and terms, with the headings for the table of contents.
 * - faq/*.json → faqs.json: the FAQ (client request 2026-10-27), answers split into paragraphs on
 *   blank lines. A question added in the CMS gets the FAQ page as its (owner-confirmed) source.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DEVICES_DIR, fromEntry, type DeviceEntry } from "./devices";
import { ACCESSORIES_DIR, BLOG_DIR, BLOG_EN_DIR, FAQ_DIR, GENERATED_DIR, LEGAL_DIR, PAGES_DIR, SEO_DIR, readEntries } from "./files";
import { headingLevels } from "./heading-levels";
import Markdoc from "@markdoc/markdoc";
import yaml from "js-yaml";

const ROOT = process.cwd();
const ORIGIN = "https://www.phonerepairs.nl";
const today = new Date().toISOString().slice(0, 10);

type Raw = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const list = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);
const opt = (v: unknown) => str(v) || undefined;

function section(raw: Raw) {
  const image = (raw.image ?? {}) as Raw;
  return {
    heading: str(raw.heading),
    intro: list(raw.intro),
    body: list(raw.body),
    bullets: list(raw.bullets),
    steps: list(raw.steps),
    prices: (Array.isArray(raw.prices) ? (raw.prices as Raw[]) : [])
      .filter((r) => str(r.label) && str(r.price))
      .map((r) => ({ label: str(r.label), price: str(r.price), ...(opt(r.note) ? { note: str(r.note) } : {}) })),
    ...(str(image.src)
      ? { image: { src: str(image.src), alt: str(image.alt), width: Number(image.width), height: Number(image.height), ...(typeof image.after === "number" ? { after: image.after } : {}) } }
      : {}),
  };
}

const KIND_ORDER = ["service", "faq-topic", "area"];

const pages = readEntries<Raw>(ROOT, PAGES_DIR)
  .map((p) => {
    const path = str(p.path);
    const seo = (p.seo ?? {}) as Raw;
    const sources = (Array.isArray(p.sources) ? (p.sources as Raw[]) : [])
      .filter((s) => str(s.url))
      .map((s) => ({ url: str(s.url), verification: str(s.verification) || "owner-confirmed", ...(opt(s.capturedAt) ? { capturedAt: str(s.capturedAt) } : {}), ...(opt(s.note) ? { note: str(s.note) } : {}) }));
    if (!sources.some((s) => s.url.startsWith(ORIGIN) && s.verification !== "demo")) {
      sources.push({ url: `${ORIGIN}${path}/`, verification: "owner-confirmed", capturedAt: today, note: "Written in the CMS by Phone Repairs or its agency." });
    }
    return {
      id: p.id,
      path,
      kind: str(p.kind) || "service",
      originalTitle: str(p.originalTitle) || str(p.title),
      title: str(p.title),
      eyebrow: str(p.eyebrow),
      intro: str(p.intro),
      seo: { title: str(seo.title) || str(p.title), description: str(seo.description) || str(p.intro).slice(0, 170) },
      ...(opt(p.place) ? { place: str(p.place) } : {}),
      ...(opt(p.placeKind) ? { placeKind: str(p.placeKind) } : {}),
      // Area pages need a focus (which devices are listed); "telefoon" unless the editor chose one.
      ...(opt(p.focus) ? { focus: str(p.focus) } : str(p.kind) === "area" ? { focus: "telefoon" } : {}),
      sections: (Array.isArray(p.sections) ? (p.sections as Raw[]) : []).map(section).filter((s) => s.heading),
      unconfirmed: list(p.unconfirmed),
      legacyUrls: list(p.legacyUrls),
      sources,
    };
  })
  // Stable order: service pages, FAQ topics, then area pages by place.
  .sort(
    (a, b) =>
      KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) ||
      (a.place ?? a.title).localeCompare(b.place ?? b.title, "nl") ||
      a.id.localeCompare(b.id),
  );

const seo = readEntries<Raw>(ROOT, SEO_DIR)
  .map((s) => ({ id: s.id, path: str(s.path).replace(/(.)\/$/, "$1"), title: opt(s.title), description: opt(s.description) }))
  .filter((s) => s.path.startsWith("/") && (s.title || s.description));

// Announcement bar (CMS singleton src/content/announcement.json): only written when switched on.
let announcement: { text: string; textEn?: string; linkLabel?: string; linkHref?: string } | null = null;
try {
  const a = JSON.parse(readFileSync(join(ROOT, "src/content/announcement.json"), "utf8")) as Raw;
  if (a.active === true && str(a.text)) {
    announcement = { text: str(a.text), ...(opt(a.textEn) ? { textEn: str(a.textEn) } : {}), ...(opt(a.linkLabel) && opt(a.linkHref) ? { linkLabel: str(a.linkLabel), linkHref: str(a.linkHref) } : {}) };
  }
} catch {
  // No announcement file: no bar.
}

// Devices and price lists (CMS collection src/content/toestellen, one file per device).
const deviceErrors: string[] = [];
const deviceEntries = readdirSync(join(ROOT, DEVICES_DIR))
  .filter((f) => f.endsWith(".json"))
  .sort()
  .map((f) => ({ slug: f.slice(0, -5), entry: JSON.parse(readFileSync(join(ROOT, DEVICES_DIR, f), "utf8")) as DeviceEntry }));
// A device duplicated in the CMS carries the original's hidden provenance (old URLs, sources). The
// original keeps it: the device whose slug is in the old URL, else the first one. Copies count as new.
const legacyClaims = new Map<string, string[]>();
for (const { slug, entry } of deviceEntries) {
  for (const url of entry.legacyUrls ?? []) legacyClaims.set(url, [...(legacyClaims.get(url) ?? []), slug]);
}
for (const [url, slugs] of legacyClaims) {
  if (slugs.length < 2) continue;
  const owner = slugs.find((s) => url.replace(/\/$/, "").endsWith(`/${s}`)) ?? slugs[0];
  for (const { slug, entry } of deviceEntries) {
    if (slug === owner || !slugs.includes(slug)) continue;
    delete entry.legacyUrls;
    delete entry.sources;
    delete entry.extra;
    delete entry.priceSource;
    console.warn(`! toestel ${slug} is een kopie van ${owner}: herkomst van ${owner} niet overgenomen`);
  }
}
const deviceRecords = deviceEntries.map(({ slug, entry }) => fromEntry(slug, entry, deviceErrors));
if (deviceErrors.length) {
  console.error(deviceErrors.map((e) => `✗ ${e}`).join("\n"));
  process.exit(1);
}
const devices = deviceRecords.map((r) => r.device).sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
const priceLists = deviceRecords.flatMap((r) => (r.priceList ? [r.priceList] : []));

// Images without alt text get the post title (SEO/accessibility); the shop can still set a real alt in the CMS.
const fillAlt = (html: string, title: string) =>
  html.replace(/<img ([^>]*?)alt=""([^>]*)>/g, (_m, a, b) => `<img ${a}alt="${title.replace(/"/g, "&quot;")}"${b}>`);

// Blog posts (CMS collection src/content/blog: Markdoc with frontmatter), rendered to HTML.
const blogPosts = readdirSync(join(ROOT, BLOG_DIR))
  .filter((f) => f.endsWith(".mdoc"))
  .map((f) => {
    const slug = f.slice(0, -5);
    const file = readFileSync(join(ROOT, BLOG_DIR, f), "utf8");
    const match = file.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    const front = (match ? yaml.load(match[1]) : {}) as Raw;
    const body = match ? match[2] : file;
    // Markdoc wraps the result in <article>; the blog page has its own.
    const html = Markdoc.renderers
      .html(Markdoc.transform(Markdoc.parse(body)))
      .replace(/^<article>|<\/article>$/g, "");
    const htmlAlt = fillAlt(headingLevels(html), str(front.title));
    const seo = (front.seo ?? {}) as Raw;
    const date = (v: unknown) => (v instanceof Date ? v.toISOString().slice(0, 10) : opt(v));
    const pl = (front.priceList ?? {}) as Raw;
    const priceItems = (Array.isArray(pl.items) ? (pl.items as Raw[]) : [])
      .filter((r) => str(r.name) && str(r.price))
      .map((r) => ({
        ...(opt(r.group) ? { group: str(r.group) } : {}),
        name: str(r.name),
        price: str(r.price),
        ...(opt(r.text) ? { text: str(r.text) } : {}),
        ...(opt(r.textEn) ? { textEn: str(r.textEn) } : {}),
      }));
    const priceList = str(pl.heading) && priceItems.length
      ? { heading: str(pl.heading), ...(opt(pl.subheading) ? { subheading: str(pl.subheading) } : {}), items: priceItems }
      : undefined;
    const sources = Array.isArray(front.sources) && front.sources.length
      ? (front.sources as Raw[])
      : [{ url: `${ORIGIN}/blog-post/${slug}/`, verification: "owner-confirmed", capturedAt: today, note: "Written in the CMS by Phone Repairs." }];
    return {
      id: slug,
      slug,
      title: str(front.title),
      ...(date(front.publishedAt) ? { publishedAt: date(front.publishedAt) } : {}),
      ...(date(front.updatedAt) ? { updatedAt: date(front.updatedAt) } : {}),
      ...(opt(front.topic) ? { topic: str(front.topic) } : {}),
      // No summary typed in the CMS: the start of the text.
      excerpt:
        str(front.excerpt) ||
        (() => {
          const text = html
            .replace(/<\/(p|h\d|li)>/g, " ")
            .replace(/<[^>]+>/g, "")
            .replace(/&amp;/g, "&")
            .replace(/&quot;/g, '"')
            .replace(/&#39;|&apos;/g, "'")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/\s+/g, " ")
            .trim();
          return text.length > 200 ? `${text.slice(0, 199).replace(/\s+\S*$/, "")}…` : text;
        })(),
      summary: list(front.summary),
      bodyHtml: htmlAlt,
      ...(priceList ? { priceList } : {}),
      legacyUrls: list(front.legacyUrls),
      sources,
      ...(opt(seo.title) || opt(seo.description) ? { seo: { ...(opt(seo.title) ? { title: str(seo.title) } : {}), ...(opt(seo.description) ? { description: str(seo.description) } : {}) } } : {}),
      extra: (front.extra ?? {}) as Raw,
    };
  })
  // Newest first, as on the original blog.
  .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "") || a.slug.localeCompare(b.slug));

// English blog posts (src/content/blog-en/<slug>.md: front matter title, excerpt, seoTitle, seoDescription + markdown body).
const blogEn: Record<string, { title: string; excerpt: string; bodyHtml: string; seo?: { title?: string; description?: string }; priceList?: Raw }> = {};
if (existsSync(join(ROOT, BLOG_EN_DIR))) {
  for (const f of readdirSync(join(ROOT, BLOG_EN_DIR)).filter((n) => n.endsWith(".md"))) {
    const file = readFileSync(join(ROOT, BLOG_EN_DIR, f), "utf8");
    const match = file.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!match) throw new Error(`${BLOG_EN_DIR}/${f}: front matter missing`);
    const front = yaml.load(match[1]) as Raw;
    const bodyHtml = fillAlt(headingLevels(Markdoc.renderers.html(Markdoc.transform(Markdoc.parse(match[2]))).replace(/^<article>|<\/article>$/g, "")), str(front.title));
    blogEn[f.slice(0, -3)] = {
      title: str(front.title),
      excerpt: str(front.excerpt),
      bodyHtml,
      // Optional English texts for the rate list under the post: heading, subheading and per item group/name (same order).
      ...(front.priceList ? { priceList: front.priceList as Raw } : {}),
      ...(opt(front.seoTitle) || opt(front.seoDescription)
        ? { seo: { ...(opt(front.seoTitle) ? { title: str(front.seoTitle) } : {}), ...(opt(front.seoDescription) ? { description: str(front.seoDescription) } : {}) } }
        : {}),
    };
  }
}

// FAQ (CMS collection src/content/faq, one file per question).
const faqs = readEntries<Raw>(ROOT, FAQ_DIR)
  .map((e) => ({
    id: e.id,
    question: str(e.question),
    answer: str(e.answer).split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean),
    order: typeof e.order === "number" ? e.order : 500,
    topics: list(e.topics),
    ...(opt(e.group) ? { group: str(e.group) } : {}),
    repairIds: list(e.repairIds),
    sources: Array.isArray(e.sources) && e.sources.length
      ? e.sources
      : [{ url: `${ORIGIN}/veelgestelde-vragen/`, verification: "owner-confirmed", capturedAt: today, note: "Added in the CMS by Phone Repairs." }],
  }))
  .filter((f) => f.question && f.answer.length)
  .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

// Accessories (CMS collection src/content/accessoires, one file per article), shown as typed.
const accessories = readEntries<Raw>(ROOT, ACCESSORIES_DIR)
  .map((e) => ({
    id: e.id,
    name: str(e.name),
    ...(opt(e.price) ? { price: str(e.price) } : {}),
    ...(opt(e.image) ? { image: str(e.image) } : {}),
    ...(opt(e.description) ? { description: str(e.description) } : {}),
    ...(opt(e.nameEn) ? { nameEn: str(e.nameEn) } : {}),
    ...(opt(e.descriptionEn) ? { descriptionEn: str(e.descriptionEn) } : {}),
    order: typeof e.order === "number" ? e.order : 100,
  }))
  .filter((a) => a.name)
  .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, "nl"));

mkdirSync(join(ROOT, GENERATED_DIR), { recursive: true });
// Privacy statement and terms (src/content/juridisch): Dutch only, as the shop wrote them.
const legal = Object.fromEntries(
  readdirSync(join(ROOT, LEGAL_DIR)).map((f) => {
    const match = readFileSync(join(ROOT, LEGAL_DIR, f), "utf8").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!match) throw new Error(`${LEGAL_DIR}/${f}: front matter missing`);
    const front = yaml.load(match[1]) as Raw;
    const headings: { id: string; text: string }[] = [];
    const bodyHtml = Markdoc.renderers
      .html(Markdoc.transform(Markdoc.parse(match[2])))
      .replace(/^<article>|<\/article>$/g, "")
      .replace(/<h2>(.*?)<\/h2>/g, (_m, text: string) => {
        const id = `artikel-${headings.length + 1}`;
        headings.push({ id, text });
        return `<h2 id="${id}">${text}</h2>`;
      });
    return [f.slice(0, -3), { title: str(front.title), version: str(front.version), pdf: str(front.pdf), description: str(front.description), headings, bodyHtml }];
  }),
);

writeFileSync(join(ROOT, GENERATED_DIR, "legal.json"), JSON.stringify(legal, null, 2) + "\n");
writeFileSync(join(ROOT, GENERATED_DIR, "accessories.json"), JSON.stringify(accessories, null, 2) + "\n");
writeFileSync(join(ROOT, GENERATED_DIR, "faqs.json"), JSON.stringify(faqs, null, 2) + "\n");
writeFileSync(join(ROOT, GENERATED_DIR, "blog.json"), JSON.stringify(blogPosts, null, 2) + "\n");
writeFileSync(join(ROOT, GENERATED_DIR, "blog-en.json"), JSON.stringify(blogEn, null, 2) + "\n");
writeFileSync(join(ROOT, GENERATED_DIR, "devices.json"), JSON.stringify(devices, null, 2) + "\n");
writeFileSync(join(ROOT, GENERATED_DIR, "price-lists.json"), JSON.stringify(priceLists, null, 2) + "\n");
writeFileSync(join(ROOT, GENERATED_DIR, "announcement.json"), JSON.stringify(announcement, null, 2) + "\n");
writeFileSync(join(ROOT, GENERATED_DIR, "landing-pages.json"), JSON.stringify(pages, null, 2) + "\n");
writeFileSync(join(ROOT, GENERATED_DIR, "seo-overrides.json"), JSON.stringify(seo, null, 2) + "\n");
console.log(`Content: ${pages.length} pages, ${seo.length} SEO overrides, ${devices.length} devices, ${blogPosts.length} blog posts, ${faqs.length} FAQs, ${accessories.length} accessories → ${GENERATED_DIR}/`);
