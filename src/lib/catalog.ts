import { z } from "zod";
import {
  blogArticleSchema,
  brandSchema,
  claimSchema,
  deviceCategorySchema,
  deviceModelSchema,
  faqItemSchema,
  landingImageSchema,
  landingPageSchema,
  priceListSchema,
  repairServiceSchema,
  warrantyInfoSchema,
  type Brand,
  type DeviceCategory,
  type DeviceModel,
  type LandingPage,
  type PriceList,
  type PriceRow,
  type RepairService,
} from "@/types/content";

import categoriesJson from "@/data/categories.json";
import brandsJson from "@/data/brands.json";
import { APPLE_PAGES, MOVED, OPPO_TEXT_PAGE } from "@/lib/moved-paths";
import { withPrices } from "@/lib/text-prices";
import { SIM_HOLDER } from "@/lib/utils";
import repairsJson from "@/data/repairs.json";
// Devices and price lists: merged from the CMS files in src/content/toestellen by `npm run content`.
import priceListsJson from "@/data/generated/price-lists.json";
import devicesJson from "@/data/generated/devices.json";
import warrantyJson from "@/data/warranty.json";
import faqsJson from "@/data/generated/faqs.json";
import claimsJson from "@/data/claims.json";
// Merged from the CMS files in src/content/pages by `npm run content` (runs before dev/build/check).
import landingPagesJson from "@/data/generated/landing-pages.json";
// Blog posts: rendered from the CMS files in src/content/blog by `npm run content`.
import blogJson from "@/data/generated/blog.json";
import blogEnJson from "@/data/generated/blog-en.json";
import enJson from "@/data/translations/en.json";
import type { Locale } from "@/lib/i18n";
import { isLegalPath } from "@/lib/legal-paths";

// Data is validated once at module load, so a malformed record fails the build.
const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order;

export const categories = z.array(deviceCategorySchema).parse(categoriesJson).sort(byOrder);
export const devices = z.array(deviceModelSchema).parse(devicesJson);
// A device added in the CMS may be the brand's first in a category (e.g. a first Samsung tablet). A brand
// whose devices were all deleted in the CMS disappears from the site (Redmi, client request 2026-10-27).
export const brands = z
  .array(brandSchema)
  .parse(brandsJson)
  .filter((b) => devices.some((d) => d.brandId === b.id))
  .map((b) => ({ ...b, categories: [...new Set([...b.categories, ...devices.filter((d) => d.brandId === b.id).map((d) => d.categoryId)])] }))
  .sort(byOrder);
export const repairs = z.array(repairServiceSchema).parse(withPrices(repairsJson)).sort(byOrder);
export const priceLists = z.array(priceListSchema).parse(priceListsJson);
export const warranties = z.array(warrantyInfoSchema).parse(warrantyJson);
export const faqs = z.array(faqItemSchema).parse(withPrices(faqsJson));
export const claims = z.array(claimSchema).parse(claimsJson);
const allLandingPages = z.array(landingPageSchema).parse(withPrices(landingPagesJson));
export const landingPages = allLandingPages.filter((p) => !(p.path in MOVED));
/** The shop's own text about OPPO, shown on the brand page. */
export const oppoText = allLandingPages.find((p) => p.path === OPPO_TEXT_PAGE);
export const blogPosts = z.array(blogArticleSchema).parse(withPrices(blogJson));

const brandById = new Map(brands.map((b) => [b.id, b]));
const categoryById = new Map(categories.map((c) => [c.id, c]));
const repairBySlug = new Map(repairs.map((r) => [r.slug, r]));
const deviceByPath = new Map(devices.map((d) => [`${d.brandId}/${d.slug}`, d]));
// Taptic Engine, SIM card holder and "Software herstellen" are always the last rows, in that order (client requests 2026-12-22/23), wherever the CMS has them.
const tail = (r: PriceRow) => (/software herstel/i.test(r.label) ? 3 : SIM_HOLDER.test(r.label) ? 2 : /^taptic engine/i.test(r.label) ? 1 : 0);
const priceListByDevice = new Map(
  priceLists.map((l) => [l.deviceId, { ...l, rows: [...l.rows].sort((a, b) => tail(a) - tail(b)) }]),
);

export const getBrand = (id: string): Brand | undefined => brandById.get(id);
export const getCategory = (id: string): DeviceCategory | undefined => categoryById.get(id);
export const getRepair = (slug: string): RepairService | undefined => repairBySlug.get(slug);
export const getDevice = (brandId: string, slug: string): DeviceModel | undefined =>
  deviceByPath.get(`${brandId}/${slug}`);

/** In the order of the original site's menu (newest models first), then by name. */
export function sortDevices(list: DeviceModel[]): DeviceModel[] {
  return [...list].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, "nl", { numeric: true }));
}

export function devicesForBrand(brandId: string, categoryId?: string): DeviceModel[] {
  return sortDevices(
    devices.filter((d) => d.brandId === brandId && (!categoryId || d.categoryId === categoryId)),
  );
}

/** Devices that show best at the top of their brand's page; for other brands the rule below picks one. */
const SHOWCASE = new Set(["iphone-18-pro", "ipad-air-2024-13-m2", "mac-book-pro-16-2023-m2-a2780", "galaxy-s25-fe"]);
/** The device at the top of a brand's page: the newest one whose photo is sharp and has parts that move. */
export const showcaseDevice = (list: DeviceModel[]) => {
  const chosen = list.find((d) => SHOWCASE.has(d.slug));
  if (chosen) return chosen;
  const moving = list.filter((d) => d.motion && d.motion.kind !== "single");
  return moving.find((d) => d.motion!.height >= 480 || d.categoryId === "laptop" || d.categoryId === "console") ?? moving[0] ?? list[0];
};

/**
 * Apple is shown per product line (client request): iPhone, iPad and MacBook are brands
 * to customers, "Apple" only distracts. Each line has its own page (`APPLE_PAGES`); models stay under /reparaties/apple.
 */
const APPLE_LINES: Record<string, string> = { smartphone: "iPhone", tablet: "iPad", laptop: "MacBook" };

/** Brand name as shown to visitors, per device category ("iPhone" for Apple smartphones). */
export function brandLabel(brandId: string, categoryId?: string): string {
  if (brandId === "apple" && categoryId && APPLE_LINES[categoryId]) return APPLE_LINES[categoryId];
  return brandById.get(brandId)?.name ?? brandId;
}

export type BrandEntry = { key: string; brandId: string; categoryId?: string; label: string; href: string };

/** Brands as visitors pick them: Apple split into iPhone, iPad and MacBook. */
export function brandEntries(categoryId?: string): BrandEntry[] {
  const entries = brands
    .filter((b) => !categoryId || b.categories.includes(categoryId))
    .flatMap((b) => {
      if (b.id !== "apple") {
        const anchor = categoryId && b.categories.length > 1 ? `#${categoryId}` : "";
        return [{ key: b.id, brandId: b.id, categoryId, label: b.name, href: `${brandPath(b.id)}${anchor}` }];
      }
      return (categoryId ? [categoryId] : b.categories).map((c) => ({
        key: `apple-${c}`,
        brandId: b.id,
        categoryId: c,
        label: APPLE_LINES[c] ?? b.name,
        href: linePath(b.id, c),
      }));
    });
  // Mixed lists follow the client's phone brand order (iPhone first), then iPad and MacBook; Nintendo always last (Martijn, 2026-12-30).
  const rank = (e: BrandEntry) => (e.brandId === "nintendo" ? 2 : !categoryId && e.brandId === "apple" && e.categoryId !== "smartphone" ? 1 : 0);
  return entries.sort((a, b) => rank(a) - rank(b));
}

export function brandsForCategory(categoryId: string): Brand[] {
  return brands.filter((b) => b.categories.includes(categoryId));
}

export function repairsForDevice(device: DeviceModel): RepairService[] {
  if (device.repairs) {
    // Always the global repair order (camera above "overige"), whatever order the device lists its slugs in.
    return device.repairs
      .map((slug) => repairBySlug.get(slug))
      .filter((r): r is RepairService => !!r)
      .sort(byOrder);
  }
  return repairs.filter((r) => r.categories.includes(device.categoryId));
}

/**
 * The device's price table as published on the current site (verbatim rows with their
 * source URL). Every list comes from the client's WordPress export, so it may be shown.
 */
export const getPriceList = (deviceId: string): PriceList | undefined => priceListByDevice.get(deviceId);

/** Rows of one repair category, in the original order. */
export function priceRows(deviceId: string, repairId: string): PriceRow[] {
  return getPriceList(deviceId)?.rows.filter((r) => r.repairId === repairId) ?? [];
}

/** Lowest published price for a repair category ("vanaf €…"); undefined when all rows are on request. */
export function fromPrice(deviceId: string, repairId: string): number | undefined {
  const amounts = priceRows(deviceId, repairId).flatMap((r) => (r.amount === null ? [] : [r.amount]));
  return amounts.length ? Math.min(...amounts) : undefined;
}

/** Neighbours in the same series, closest in the menu first. The iPhone Air is shown with the iPhone 17 models too (Martijn, 2027-01-02). */
export function relatedDevices(device: DeviceModel, limit = 4): DeviceModel[] {
  return devices
    .filter((d) => d.id !== device.id && d.brandId === device.brandId && (d.series === device.series || (device.series === "iPhone 17" && d.series === "iPhone Air")))
    .sort((a, b) => Math.abs(a.order - device.order) - Math.abs(b.order - device.order))
    .slice(0, limit);
}

export const popularDevices = sortDevices(devices.filter((d) => d.popular));

export const devicePath = (d: Pick<DeviceModel, "brandId" | "slug">) => `/reparaties/${d.brandId}/${d.slug}`;
const moved = (path: string) => MOVED[path] ?? path;
export const brandPath = (brandId: string) => moved(`/reparaties/${brandId}`);
/** The page with a device's own line: iPhone, iPad and MacBook apart, every other brand its brand page. */
export const linePath = (brandId: string, categoryId: string) => (brandId === "apple" && APPLE_PAGES[categoryId]) || brandPath(brandId);
export const repairPath = (slug: string) => moved(`/reparatie/${slug}`);

export const generalWarranty = warranties.find((w) => w.id === "algemeen");

/** Lightweight shape sent to the client-side device finder. */
export type FinderDevice = Pick<
  DeviceModel,
  "id" | "slug" | "name" | "brandId" | "categoryId" | "series" | "releaseYear" | "art" | "photo" | "photoCredit" | "aliases"
> & {
  repairs: string[];
  /** Lowest published price per repair category. */
  prices: Record<string, number>;
  /** Number of price rows per repair category (several part qualities). */
  options: Record<string, number>;
  /** Per repair: more than one distinct price, so "vanaf" is true (client request 2026-12-18). */
  multi: Record<string, boolean>;
  /** Foldables only: separate price chips (outer screen, inner screen, ...), each a lowest price over some rows of one repair. */
  chips?: FinderChip[];
};

export type FinderChip = {
  id: "buiten" | "binnen" | "batterij" | "achterkant" | "oplaadpoort";
  repairId: string;
  /** Row labels must match / must not match these regular expressions (sources, case-insensitive). */
  include?: string;
  exclude?: string;
  from: number;
  multi: boolean;
  /** Number of price rows behind the chip. */
  rows: number;
};

const OUTER = "buiten";

/** The price rows behind a chip. */
export const chipRows = (deviceId: string, c: Pick<FinderChip, "repairId" | "include" | "exclude">) =>
  priceRows(deviceId, c.repairId)
    .filter((r) => (!c.include || new RegExp(c.include, "i").test(r.label)) && (!c.exclude || !new RegExp(c.exclude, "i").test(r.label)));

/** Foldables (client request 2026-12-18): outer screen, inner screen, battery, charging port, back, then the rest, each with its own price. */
export function foldChips(d: DeviceModel): FinderChip[] | undefined {
  if (d.art !== "phone-foldable" && d.art !== "phone-flip") return;
  const specs: Omit<FinderChip, "from" | "multi" | "rows">[] = [
    { id: "buiten", repairId: "scherm-vervangen", include: OUTER },
    { id: "buiten", repairId: "achterkant-vervangen", include: OUTER },
    { id: "binnen", repairId: "scherm-vervangen", include: "binnen" },
    { id: "batterij", repairId: "batterij-vervangen" },
    { id: "oplaadpoort", repairId: "oplaadpoort-repareren" },
    { id: "achterkant", repairId: "achterkant-vervangen", exclude: OUTER },
  ];
  return specs.flatMap((c) => {
    const rows = chipRows(d.id, c);
    const amounts = rows.flatMap((r) => (r.amount === null ? [] : [r.amount]));
    return amounts.length ? [{ ...c, from: Math.min(...amounts), multi: new Set(amounts).size > 1, rows: rows.length }] : [];
  });
}

export function finderIndex(): FinderDevice[] {
  return sortDevices(devices).map((d) => {
    const deviceRepairs = repairsForDevice(d).map((r) => r.id);
    const verified: Record<string, number> = {};
    const options: Record<string, number> = {};
    const multi: Record<string, boolean> = {};
    for (const repairId of deviceRepairs) {
      const from = fromPrice(d.id, repairId);
      if (from) verified[repairId] = from;
      options[repairId] = priceRows(d.id, repairId).length;
      multi[repairId] = new Set(priceRows(d.id, repairId).flatMap((r) => (r.amount === null ? [] : [r.amount]))).size > 1;
    }
    return {
      id: d.id,
      slug: d.slug,
      name: d.name,
      brandId: d.brandId,
      categoryId: d.categoryId,
      series: d.series,
      releaseYear: d.releaseYear,
      art: d.art,
      ...(d.photo ? { photo: d.photo } : {}),
      ...(d.photoCredit ? { photoCredit: d.photoCredit } : {}),
      aliases: d.aliases,
      repairs: deviceRepairs,
      prices: verified,
      options,
      multi,
      ...(foldChips(d) ? { chips: foldChips(d) } : {}),
    };
  });
}

const landingByPath = new Map(landingPages.map((p) => [p.path, p]));
export const getLandingPage = (path: string): LandingPage | undefined => landingByPath.get(path);
export const areaPages = landingPages.filter((p) => p.kind === "area");
export const servicePages = landingPages.filter((p) => p.kind === "service");
export const faqTopicPages = landingPages.filter((p) => p.kind === "faq-topic");

/** Places served, each with its area pages (original URLs), in data order. */
/** Pages per place; `placeKind` is undefined for regions and shopping centres. */
export function areasByPlace(): { place: string; placeKind?: "wijk" | "plaats"; pages: LandingPage[] }[] {
  const groups = new Map<string, { place: string; placeKind?: "wijk" | "plaats"; pages: LandingPage[] }>();
  for (const page of areaPages) {
    const place = page.place ?? page.title;
    const group = groups.get(place) ?? { place, placeKind: page.placeKind, pages: [] };
    group.pages.push(page);
    groups.set(place, group);
  }
  return [...groups.values()];
}

export const blogPath = (slug: string) => `/blog-post/${slug}`;
export const getBlogPost = (slug: string) => blogPosts.find((p) => p.slug === slug);

/* --------------------------------------------------------------------------
 * Translations. Content is stored in Dutch; English overlays live in
 * src/data/translations/en.json keyed by record id (same sources apply).
 * ------------------------------------------------------------------------ */
const landingSectionText = z.object({
  heading: z.string(),
  intro: z.array(z.string()).default([]),
  body: z.array(z.string()).default([]),
  bullets: z.array(z.string()).default([]),
  steps: z.array(z.string()).default([]),
  prices: z.array(z.object({ label: z.string(), price: z.string(), note: z.string().optional() })).default([]),
  image: landingImageSchema.optional(),
});
const translationsSchema = z.object({
  categories: z.record(z.string(), z.object({ name: z.string(), plural: z.string(), description: z.string() })),
  repairs: z.record(
    z.string(),
    z.object({
      name: z.string(),
      shortName: z.string(),
      summary: z.string(),
      description: z.array(z.string()),
      advice: z.array(z.string()),
      details: repairServiceSchema.shape.details.optional(),
    }),
  ),
  faqs: z.record(z.string(), z.object({ question: z.string(), answer: z.array(z.string()) })),
  claims: z.record(z.string(), z.object({ title: z.string(), body: z.string() })),
  landingPages: z.record(
    z.string(),
    z.object({
      title: z.string(),
      eyebrow: z.string(),
      intro: z.string(),
      seo: z.object({ title: z.string().max(70), description: z.string().max(170) }),
      sections: z.array(landingSectionText),
      unconfirmed: z.array(z.string()),
    }),
  ),
  blog: z.record(z.string(), z.object({ title: z.string(), excerpt: z.string(), summary: z.array(z.string()) })),
});
export const englishContent = translationsSchema.parse(withPrices(enJson));

function overlay<T extends { id: string }, O extends object>(item: T, table: Record<string, O>, locale: Locale): T {
  if (locale === "nl") return item;
  const extra = table[item.id];
  return extra ? { ...item, ...extra } : item;
}

export const localizeCategory = (c: DeviceCategory, locale: Locale) => overlay(c, englishContent.categories, locale);
export const localizeRepair = (r: RepairService, locale: Locale) => overlay(r, englishContent.repairs, locale);
export const localizeFaq = (f: z.infer<typeof faqItemSchema>, locale: Locale) => overlay(f, englishContent.faqs, locale);
export const localizeClaim = (c: z.infer<typeof claimSchema>, locale: Locale) => overlay(c, englishContent.claims, locale);
/** The translation holds its own copy of the rate tables; amounts always come from the Dutch page, which the shop edits. */
export const localizeLanding = (p: LandingPage, locale: Locale): LandingPage => {
  const page = overlay(p, englishContent.landingPages, locale);
  if (page === p || page.sections.length !== p.sections.length) return page;
  const sections = page.sections.map((section, i) => {
    const source = p.sections[i].prices;
    if (section.prices.length !== source.length) return section;
    return {
      ...section,
      // Only bare amounts: "vanaf €30" or "Op aanvraag" keep their translation.
      prices: section.prices.map((row, j) => (/^€\s?[\d.,-]+$/.test(source[j].price) ? { ...row, price: source[j].price } : row)),
    };
  });
  return { ...page, sections };
};
// Fully translated posts (src/content/blog-en, generated by `npm run content`): title, excerpt, SEO and the whole body.
const englishBlogFull = z
  .record(
    z.string(),
    z.object({
      title: z.string(),
      excerpt: z.string(),
      bodyHtml: z.string(),
      shareImage: z.string().optional(),
      cardImage: z.string().optional(),
      seo: z.object({ title: z.string().optional(), description: z.string().optional() }).optional(),
      priceList: z
        .object({
          heading: z.string().optional(),
          subheading: z.string().optional(),
          items: z.array(z.object({ group: z.string().optional(), name: z.string().optional(), text: z.string().optional() })).optional(),
        })
        .optional(),
    }),
  )
  .parse(withPrices(blogEnJson));
export const hasEnglishBody = (slug: string) => slug in englishBlogFull;
export const localizeBlog = (p: z.infer<typeof blogArticleSchema>, locale: Locale) => {
  const base = overlay(p, englishContent.blog, locale);
  const full = locale === "en" ? englishBlogFull[p.id] : undefined;
  if (!full) return base;
  const { priceList: pl, ...text } = full;
  const priceList = base.priceList && pl
    ? {
        ...base.priceList,
        ...(pl.heading ? { heading: pl.heading } : {}),
        ...(pl.subheading ? { subheading: pl.subheading } : {}),
        items: base.priceList.items.map((item, i) => ({ ...item, ...pl.items?.[i] })),
      }
    : base.priceList;
  return { ...base, ...text, priceList };
};

/**
 * Pages that exist in Dutch only (SEO advice HV Media, 2026-12-03): area pages and blog posts without an
 * English text. Their /en URL redirects (area pages to the English service area, posts to the Dutch post)
 * and they have no English hreflang or sitemap entry.
 */
export function isDutchOnly(path: string): boolean {
  return (
    isLegalPath(path) ||
    landingPages.some((p) => p.kind === "area" && p.path === path) ||
    blogPosts.some((p) => blogPath(p.slug) === path && !englishContent.blog[p.slug] && !hasEnglishBody(p.slug))
  );
}
/** Where the English URL of a Dutch-only page goes. */
export const dutchOnlyEnglishTarget = (path: string) => (path.startsWith("/blog-post/") || isLegalPath(path) ? path : "/en/service-area");
