import type { NextConfig } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { resolveLegacyTarget } from "./src/lib/legacy-targets";
import { locales, localizePath } from "./src/lib/i18n";
import { MOVED } from "./src/lib/moved-paths";
import { staticPaths } from "./src/lib/routes";

type InventoryRecord = { url: string; targetPath: string | null; redirect: boolean };

/** 301s for original URLs whose path changes. Source of truth: src/data/url-inventory.json */
function legacyRedirects() {
  const inventory: InventoryRecord[] = JSON.parse(
    readFileSync(join(process.cwd(), "src/data/url-inventory.json"), "utf8"),
  );
  // Devices, blog posts and pages as built from the CMS (`npm run content` runs before every build).
  const generated = (file: string) => {
    try {
      return JSON.parse(readFileSync(join(process.cwd(), "src/data/generated", file), "utf8")) as { brandId?: string; slug: string; path?: string }[];
    } catch {
      return null;
    }
  };
  const devices = generated("devices.json");
  const posts = generated("blog.json");
  const pages = generated("landing-pages.json");
  const pagePaths = new Set<string>([...staticPaths, ...(pages?.map((p) => p.path as string) ?? [])]);
  const devicePaths = new Set(devices?.map((d) => `${d.brandId}/${d.slug}`));
  const postSlugs = new Set(posts?.map((p) => p.slug));
  const has = {
    device: (brandId: string, slug: string) => !devices || devicePaths.has(`${brandId}/${slug}`),
    brand: (brandId: string) => !devices || devices.some((d) => d.brandId === brandId),
    blogPost: (slug: string) => !posts || postSlugs.has(slug),
    page: (path: string) => !pages || pagePaths.has(path),
  };
  // The generated rules also match the trailing slash of the WordPress URLs: one 301, no 308 first.
  // Also URLs kept as they were whose page was since deleted in the CMS: they redirect too.
  return inventory
    .filter((r) => r.targetPath && (r.redirect || resolveLegacyTarget(r.targetPath, has) !== r.targetPath))
    .map((r) => ({
      source: new URL(r.url).pathname.replace(/\/$/, "") || "/",
      destination: resolveLegacyTarget(r.targetPath as string, has),
      statusCode: 301 as const,
    }))
    // Redirects run before routing: an old URL the shop gave its own page in the CMS (e.g.
    // /iphone-reparatie-zaltbommel, 2026-11-03) keeps that page instead of redirecting.
    .filter((r) => r.source !== r.destination && !(pages && pages.some((p) => p.path === r.source)));
}

const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Copyright year in the footer, fixed at build time (pages are prerendered).
  env: { BUILD_YEAR: String(new Date().getFullYear()) },
  partialPrefetching: true,
  // Optimised images keep a year in the CDN/browser cache (the file name carries the source hash).
  images: { minimumCacheTTL: 31536000 },
  poweredByHeader: false,
  // Trailing slashes are handled in src/proxy.ts with a single 301 (old WordPress URLs end in "/").
  skipTrailingSlashRedirect: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The Dutch homepage skips the proxy (see its matcher): the proxy bundle (about 2.5 MB incl. the whole catalog) made a
  // cold start add seconds to the first byte. Same rewrite the proxy does for "/".
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/nl" }],
      // Addresses with a dot that are no file (/oude-pagina.html, /wp-login.php) skip the proxy and would open the homepage
      // through the [lang] route: a real 404 instead.
      afterFiles: [
        { source: "/en/:path*/:file(.*\\..*)", destination: "/api/niet-gevonden?lang=en" },
        { source: "/:path((?!_next/|api/|keystatic).*\\..*)", destination: "/api/niet-gevonden" },
      ],
      fallback: [],
    };
  },
  async redirects() {
    return [
      // The CMS on the old "main" branch (a bookmark or an old tab) goes to the branch the site is built from.
      {
        source: "/keystatic/branch/main/:path*",
        destination: "/keystatic/branch/claude%2Fvigilant-archimedes-gadg6d/:path*",
        permanent: false,
      },
      // One page per subject (client's choice 2026-12-29), both languages, with or without the old trailing slash.
      ...Object.entries(MOVED).flatMap(([from, to]) =>
        locales.map((l) => ({ source: `${localizePath(from, l)}{/}?`, destination: localizePath(to, l), statusCode: 301 as const })),
      ),
      { source: "/en/repairs/oneplus/:model(oneplus-nord|oneplus-nord-(?:2|2t|3|ce|ce2|ce2-lite|ce3-lite|ce4-lite|n10|n100))", destination: "/en/repairs/oneplus", statusCode: 301 },
      ...legacyRedirects(),
    ];
  },
  async headers() {
    // Belt and braces next to the robots meta tag: keep the demo out of search engines.
    // Files in public/ have no hash in their name: a week of caching (Lighthouse "cache lifetime"), then revalidate in the background.
    // /brand and /partners hold the shop's logos and marks: a year (also feeds the /_next/image TTL of those files).
    const cache = [
      ...["/brand", "/partners"].map((dir) => ({ dir, ttl: "public, max-age=31536000, immutable" })),
      ...["/images", "/wp-content/uploads"].map((dir) => ({ dir, ttl: "public, max-age=604800, stale-while-revalidate=86400" })),
    ].map(({ dir, ttl }) => ({ source: `${dir}/:path*`, headers: [{ key: "Cache-Control", value: ttl }] }));
    const security = [
      // Scripts only from the site itself and the Google review widget (Trustindex); the pages are static, so inline scripts
      // cannot carry a nonce. Maps, YouTube and Zoho are frames with their own rules. Dev and React's dev tools need eval.
      {
        key: "Content-Security-Policy",
        value: [
          `script-src 'self' 'unsafe-inline' https://cdn.trustindex.io${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
          "worker-src 'self' blob:",
          "frame-ancestors 'self'",
          "object-src 'none'",
          "base-uri 'self'",
          "upgrade-insecure-requests",
        ].join("; "),
      },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
    ];
    return [
      { source: "/:path*", headers: security },
      ...cache,
      ...(allowIndexing ? [] : [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }]),
    ];
  },
};

export default nextConfig;
