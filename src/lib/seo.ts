import { getKiyohSummary } from "@/lib/kiyoh";
import type { Metadata } from "next";
import type { FaqItem } from "@/types/content";
import { localeTag, localizePath, type Locale } from "@/lib/i18n";
import { allowIndexing, site, whatsappHref } from "@/lib/site";
// Title/description per URL, edited in the CMS (src/content/seo), merged by `npm run content`.
import seoOverridesJson from "@/data/generated/seo-overrides.json";
import { isDutchOnly, priceLists } from "@/lib/catalog";

type SeoOverride = { path: string; title?: string; description?: string };
const seoOverrides = new Map((seoOverridesJson as SeoOverride[]).map((o) => [o.path, o]));

/** The CMS override for a Dutch path, if any (Dutch pages only; English keeps its own text). */
export const seoOverride = (path: string, locale: Locale) => (locale === "nl" ? seoOverrides.get(path) : undefined);

/** Default share image (1200x630) for Open Graph and Twitter cards. */
const OG_IMAGE = "/brand/og-image.jpg";

export const absoluteUrl = (path: string) => new URL(path, site.url).toString();

/**
 * Shared metadata builder: canonical URL per language, hreflang alternates,
 * Open Graph and the noindex guard. `path` is the Dutch path.
 */
/** Appended to page titles by the layout template. */
export const TITLE_SUFFIX = " | Phone Repairs";

/**
 * Page title (SEO audit HV Media, 2026-10-13: shorter, "Den Bosch" at most once).
 * No suffix when the title already names the shop (titles copied from the current site)
 * or when it would push the title past 60 characters. A title that stays below 40 characters gets the place as well.
 */
export function titleFor(title: string): Metadata["title"] {
  const clean = title.replace(/\s*[·|–-]\s*Phone Repairs Den Bosch$/, "").trim();
  if (/phone repairs/i.test(clean) || (clean + TITLE_SUFFIX).length > 60) return { absolute: clean };
  if ((clean + TITLE_SUFFIX).length < 40 && !/den bosch/i.test(clean)) return { absolute: `${clean}${TITLE_SUFFIX} Den Bosch` };
  return clean;
}

export function pageMetadata({
  title,
  description,
  path,
  locale,
  image,
}: {
  title: string;
  description: string;
  path: string;
  locale: Locale;
  /** Own share image; without it the shop's default. */
  image?: string;
}): Metadata {
  const url = localizePath(path, locale);
  // A title set in the CMS is used exactly as written.
  const override = seoOverride(path, locale);
  if (override?.description) description = override.description;
  if (override?.title) title = override.title;
  return {
    title: override?.title ? { absolute: override.title } : titleFor(title),
    description,
    alternates: {
      canonical: url,
      // Dutch-only pages (area pages, untranslated posts) have no English alternate.
      languages: isDutchOnly(path) ? { nl: path, "x-default": path } : { nl: path, en: localizePath(path, "en"), "x-default": path },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: site.name,
      locale: localeTag[locale].replace("-", "_"),
      type: "website",
      images: [image ? { url: image, width: 1200, height: 630, alt: title } : { url: OG_IMAGE, width: 1200, height: 630, alt: site.name }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image ?? OG_IMAGE] },
    robots: allowIndexing ? { index: true, follow: true } : { index: false, follow: false },
  };
}

/** Owner and technician; the author of the blog posts (Martijn, 2026-12-29). */
const martijn = {
  "@type": "Person",
  "@id": absoluteUrl("/over-ons#martijn"),
  name: "Martijn Derks",
  jobTitle: "Mobile Device Engineer",
  url: absoluteUrl("/over-ons"),
};

/** Cheapest and dearest repair in the shop's own price lists. */
function priceRange() {
  const amounts = priceLists.flatMap((l) => l.rows.flatMap((r) => (r.repairId && r.amount ? [r.amount] : [])));
  return `€${Math.floor(Math.min(...amounts))} - €${Math.ceil(Math.max(...amounts))}`;
}

export function localBusinessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "MobilePhoneStore",
    "@id": absoluteUrl("/#business"),
    name: site.legalName,
    url: site.url,
    telephone: site.phone.e164,
    email: site.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      ...(site.address.postalCode ? { postalCode: site.address.postalCode } : {}),
      addressCountry: site.address.country,
    },
    areaServed: ["'s-Hertogenbosch", "Rosmalen", "Vught", "Oss", "Waalwijk", "Schijndel", "Sint-Oedenrode", "Sint-Michielsgestel", "Veghel", "Uden", "Eindhoven", "Geldermalsen", "Culemborg", "Kerkdriel", "Boxtel", "Oirschot", "Best", "Ammerzoden", "Deil", "Hedel", "Veen", "Tilburg", "Vlijmen", "Nieuwkuijk", "Cromvoirt", "Drunen", "Helvoirt", "Oisterwijk", "Zaltbommel"],
    // Same spot as the Google profile in site.reviews.url; lets assistants answer "near me" and give a route.
    geo: { "@type": "GeoCoordinates", latitude: 51.7156804, longitude: 5.3239593 },
    hasMap: site.navigateUrl,
    // Booking channel for agents; reachability differs from the shop's opening hours (client 2026-12-26).
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "reservations",
      telephone: site.phone.e164,
      url: whatsappHref(),
      hoursAvailable: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => `https://schema.org/${d}`),
        opens: "10:00",
        closes: "20:00",
      },
    },
    image: absoluteUrl(OG_IMAGE),
    ...(site.logo ? { logo: absoluteUrl(site.logo.src) } : {}),
    sameAs: [...site.socials.map((s) => s.url), site.reviews?.url, site.kiyoh?.url].filter(Boolean),
    founder: martijn,
    priceRange: priceRange(),
    openingHoursSpecification: site.openingHours.days.filter((d) => !d.closed).map((d) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d.day]}`,
      opens: d.opens,
      closes: d.closes,
    })),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    name: site.name,
    url: site.url,
    inLanguage: ["nl-NL", "en"],
    publisher: { "@id": absoluteUrl("/#business") },
  };
}

export function articleJsonLd(a: { title: string; description?: string; path: string; publishedAt?: string; updatedAt?: string; locale: string; image?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: a.title,
    ...(a.description ? { description: a.description } : {}),
    url: absoluteUrl(a.path),
    mainEntityOfPage: absoluteUrl(a.path),
    inLanguage: a.locale === "en" ? "en" : "nl-NL",
    image: absoluteUrl(a.image ?? OG_IMAGE),
    ...(a.publishedAt ? { datePublished: a.publishedAt } : {}),
    ...(a.updatedAt || a.publishedAt ? { dateModified: a.updatedAt ?? a.publishedAt } : {}),
    author: martijn,
    publisher: { "@id": absoluteUrl("/#business") },
  };
}

export function breadcrumbJsonLd(items: { name: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.href),
    })),
  };
}

export function faqJsonLd(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer.join(" ") },
    })),
  };
}

/**
 * Kiyoh score for the stars in Google (client request 2026-12-29). Same numbers as the badge on the
 * page, never typed in. Google's guidelines do not allow a shop to mark up its own score; the client
 * chose this knowing that. Remove this function to undo.
 */
function kiyohRating() {
  const k = getKiyohSummary();
  return k?.count ? { "@type": "AggregateRating", ratingValue: k.score, bestRating: 10, worstRating: 1, reviewCount: k.count } : null;
}

/** Service schema; offers are only included for verified prices. */
export function serviceJsonLd({
  name,
  path,
  offers,
  image = OG_IMAGE,
}: {
  name: string;
  path: string;
  /** Own picture of the device; without it the shop's default. */
  image?: string;
  offers: { name: string; price: number }[];
}) {
  const rating = kiyohRating();
  return {
    "@context": "https://schema.org",
    // Google only shows stars for some types, hence Product next to Service.
    ...(rating ? { "@type": ["Product", "Service"], aggregateRating: rating, image: absoluteUrl(image) } : { "@type": "Service" }),
    name,
    url: absoluteUrl(path),
    provider: { "@id": absoluteUrl("/#business") },
    areaServed: "'s-Hertogenbosch",
    ...(offers.length
      ? {
          offers: offers.map((o) => ({
            "@type": "Offer",
            name: o.name,
            price: o.price.toFixed(2),
            priceCurrency: "EUR",
          })),
        }
      : {}),
  };
}
