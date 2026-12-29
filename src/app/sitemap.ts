import type { MetadataRoute } from "next";
import {
  blogPath,
  blogPosts,
  brandPath,
  brands,
  devicePath,
  devices,
  isDutchOnly,
  landingPages,
  repairPath,
  repairs,
} from "@/lib/catalog";
import { localizePath, locales } from "@/lib/i18n";
import { staticPaths } from "@/lib/routes";
import { absoluteUrl } from "@/lib/seo";

/** One entry per locale, each listing its language alternates (hreflang). */
function entries(path: string, priority: number, lastModified?: string): MetadataRoute.Sitemap {
  // Dutch-only pages (area pages, untranslated posts): no English URL in the sitemap.
  const langs = isDutchOnly(path) ? locales.filter((l) => l === "nl") : locales;
  const languages = Object.fromEntries(langs.map((l) => [l, absoluteUrl(localizePath(path, l))]));
  return langs.map((l) => ({
    url: absoluteUrl(localizePath(path, l)),
    priority: l === "nl" ? priority : Math.round(priority * 0.8 * 10) / 10,
    alternates: { languages },
    ...(lastModified ? { lastModified } : {}),
  }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...staticPaths.flatMap((p) => entries(p, p === "/" ? 1 : 0.7)),
    // Brands and repairs whose page is one of the pages below (Nintendo Switch, water damage) are listed there.
    ...[...brands.map((b) => brandPath(b.id)), ...repairs.map((r) => repairPath(r.slug))].filter((p) => /^\/reparaties?\//.test(p)).flatMap((p) => entries(p, 0.8)),
    // No date for devices: the CMS does not keep one, and the old WordPress date is wrong after a price change.
    ...devices.flatMap((d) => entries(devicePath(d), 0.6)),
    ...landingPages.flatMap((p) => entries(p.path, 0.6)),
    ...blogPosts.flatMap((p) => entries(blogPath(p.slug), 0.4, p.updatedAt ?? p.publishedAt)),
  ];
}
