/**
 * Devices and their price lists as CMS entries: one JSON file per device in src/content/toestellen/
 * (file name = the URL slug), edited in Keystatic (client request 2026-10-21: add devices and change
 * all prices himself). The WordPress importer writes these files; `npm run content` turns them into
 * src/data/generated/devices.json and price-lists.json, which the site reads.
 *
 * Provenance (original URLs, sources, WordPress ids, the price list's source page) stays in the same
 * file under keys the CMS does not show (`fields.ignored()`), so a save in the CMS keeps it.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { repairForLabel } from "../migration/wordpress/devices";

export const DEVICES_DIR = "src/content/toestellen";
const ORIGIN = "https://www.phonerepairs.nl";

type Source = { url: string; verification: string; capturedAt?: string; note?: string };
type Link = { text: string; href: string };

/** One price row as stored in the CMS: the price is the text the shop types, e.g. "€130,-". */
/** `original`: shows the "Origineel" badge (client request 2026-11-04); missing = the label mentions "origineel". */
export type PriceEntry = { label: string; price: string; repairId: string; popular: boolean; original?: boolean; originalPulled?: boolean; softOled?: boolean; premiumBattery?: boolean; waterschade?: boolean; links: Link[] };
/** `softOled`: shows the "Premium Soft OLED" badge (client request 2026-12-04); missing = the label mentions Soft/premium OLED. */
const SOFT_OLED_LABEL = /\b(soft|premium) oled\b/i;

export type DeviceEntry = {
  name: string;
  brandId: string;
  categoryId: string;
  series: string;
  order: number;
  releaseYear: string;
  art: string;
  /** Public path of the shop's own photo (Keystatic image field), or empty. */
  photo?: string | null;
  popular: boolean;
  aliases: string[];
  seo: { title: string; description: string };
  prices: PriceEntry[];
  legacyUrls?: string[];
  sources?: Source[];
  extra?: Record<string, unknown>;
  priceSource?: { sourceUrl: string; capturedAt: string; updatedAt: string };
};

/** Select values for rows that are not a repair, or whose category follows from the label. */
export const ACCESSORY = "accessoire";
export const AUTO = "auto";

type Device = {
  slug: string;
  name: string;
  brandId: string;
  categoryId: string;
  series: string;
  order: number;
  releaseYear?: number;
  art: string;
  popular: boolean;
  aliases: string[];
  legacyUrls: string[];
  sources: Source[];
  seo?: { title?: string; description?: string };
  extra?: Record<string, unknown>;
};
type Row = { label: string; raw: string; repairId: string | null; popular?: boolean; links?: Link[] };
type PriceList = { sourceUrl: string; capturedAt: string; updatedAt: string; rows: Row[] };

/** Importer → CMS file. */
export function toEntry(device: Device, list: PriceList | undefined): DeviceEntry {
  return {
    name: device.name,
    brandId: device.brandId,
    categoryId: device.categoryId,
    series: device.series,
    order: device.order,
    releaseYear: device.releaseYear ? String(device.releaseYear) : "",
    art: device.art,
    photo: null,
    popular: device.popular,
    aliases: device.aliases,
    seo: { title: device.seo?.title ?? "", description: device.seo?.description ?? "" },
    prices: (list?.rows ?? []).map((r) => ({
      label: r.label,
      price: r.raw,
      repairId: r.repairId ?? ACCESSORY,
      popular: !!r.popular,
      links: r.links ?? [],
    })),
    legacyUrls: device.legacyUrls,
    sources: device.sources,
    ...(device.extra ? { extra: device.extra } : {}),
    ...(list ? { priceSource: { sourceUrl: list.sourceUrl, capturedAt: list.capturedAt, updatedAt: list.updatedAt } } : {}),
  };
}

/**
 * The price as typed in the CMS: "€130,-", "€ 130", "130" or "130,00" is an amount; "op aanvraag"
 * and "binnenkort"/"verwacht" are kept as such. Null when it cannot be read (the build then stops).
 */
export function parsePrice(text: string): { amount: number | null; status: "price" | "on-request" | "expected" } | null {
  const t = text.trim().toLowerCase();
  if (!t || /aan.?raag/.test(t)) return { amount: null, status: "on-request" };
  if (/verwacht|binnenkort/.test(t)) return { amount: null, status: "expected" };
  // The amount comes first; what follows may be ",-", ",--", ".-", ",00" and the like, but no other number.
  const m = t.match(/^(?:€\s*)?(\d{1,2}(?:\.\d{3})+|\d+)([^1-9]*)$/);
  if (!m) return null;
  const amount = Number(m[1].replace(/\./g, ""));
  return amount > 0 && amount < 10000 ? { amount, status: "price" } : null;
}

const today = () => new Date().toISOString().slice(0, 10);

type IcecatPhoto = { slug: string; file: string; replacesPhoto: { path: string; sha256: string } | null };
let icecatPhotos: Map<string, IcecatPhoto> | undefined;
const sha256 = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");

/**
 * Official product photo from Open Icecat (src/data/icecat-photos.json, `npm run icecat:download`), or null.
 * It replaces the photo that was in the CMS when it was picked, but never a photo the shop uploads later:
 * once the CMS photo is another file (other path or content), the shop's photo wins.
 */
function icecatPhoto(slug: string, cmsPhoto: string, root: string): string | null {
  icecatPhotos ??= new Map(
    (JSON.parse(readFileSync(join(root, "src/data/icecat-photos.json"), "utf8")) as IcecatPhoto[]).map((p) => [p.slug, p]),
  );
  const p = icecatPhotos.get(slug);
  if (!p || !existsSync(join(root, "public", p.file))) return null;
  if (!cmsPhoto) return p.file;
  const replaced = p.replacesPhoto;
  const cmsFile = join(root, "public", cmsPhoto);
  return replaced && cmsPhoto === replaced.path && existsSync(cmsFile) && sha256(cmsFile) === replaced.sha256 ? p.file : null;
}

function photoFields(slug: string, cmsPhoto: string, root: string) {
  const icecat = icecatPhoto(slug, cmsPhoto, root);
  if (icecat) return { photo: icecat, photoCredit: "icecat" as const };
  return cmsPhoto ? { photo: cmsPhoto } : {};
}

/**
 * The label as `qualityText` expects it. The shop types the shown text into some rows (iPads, 2026-12-30): the
 * delivery sentence then showed twice, and the pulled explanation outside its brackets stayed Dutch in English.
 */
export function plainLabel(label: string) {
  return label
    .trim()
    .replace(/[.\s]*Direct vanuit [^.]+ geleverd, nieuw (?:uit|in) de fabrieksverpakking\.?$/i, "")
    .replace(/origineel Apple(?: service pack)?\.?\s+(?=origineel Apple service pack$)/i, "")
    .replace(/origineel Apple pulled\. (originee?le?) Apple ([a-z']+ afkomstig [^.()]+)\.?$/i, "origineel pulled ($1 $2)");
}

/** CMS file → the site's device and price list records. Errors name the device and row. */
export function fromEntry(slug: string, e: DeviceEntry, errors: string[], root = process.cwd()) {
  const id = `${e.brandId}-${slug}`;
  if (e.photo?.trim() && !existsSync(join(root, "public", e.photo.trim()))) {
    errors.push(`toestel ${e.name} (${slug}): foto ${e.photo} niet gevonden`);
  }
  const path = `/reparaties/${e.brandId}/${slug}`;
  const rows = (e.prices ?? [])
    .filter((p) => p.label?.trim())
    .flatMap((p) => {
      const price = parsePrice(p.price ?? "");
      if (!price) {
        errors.push(`toestel ${e.name} (${slug}): prijs "${p.price}" bij "${p.label}" is niet te lezen (gebruik bijv. €130,- of "op aanvraag")`);
        return [];
      }
      const label = plainLabel(p.label);
      const repairId = p.repairId === ACCESSORY ? null : p.repairId === AUTO || !p.repairId ? repairForLabel(label) : p.repairId;
      const links = (p.links ?? []).filter((l) => l.text?.trim() && l.href?.trim() && label.includes(l.text));
      return [
        {
          label,
          raw: p.price.trim() || "op aanvraag",
          ...price,
          repairId,
          ...(p.popular ? { popular: true } : {}),
          // Accessories never get the badge; a row without the field falls back to its label.
          original: repairId !== null && (p.original ?? /\borigine(el|le)\b/i.test(label)),
          ...(repairId !== null && p.originalPulled ? { originalPulled: true } : {}),
          ...(repairId !== null && (p.softOled ?? SOFT_OLED_LABEL.test(label)) ? { softOled: true } : {}),
          ...(repairId !== null && (p.premiumBattery ?? /premium batterij/i.test(label)) ? { premiumBattery: true } : {}),
          // "Waterschade" badge, a CMS switch per row (client request 2026-12-11); missing = water damage rows.
          ...(repairId !== null && (p.waterschade ?? repairId === "waterschade") ? { waterschade: true } : {}),
          ...(links.length ? { links } : {}),
        },
      ];
    });
  // Device data is sent to the browser: only our own site's sources go along, internal price notes stay in the CMS file.
  const own = (e.sources ?? []).filter((s) => (s as { url?: string }).url?.startsWith(ORIGIN));
  const sources = own.length
    ? own
    : [{ url: `${ORIGIN}${path}/`, verification: "owner-confirmed", capturedAt: today(), note: "Added in the CMS by Phone Repairs." }];
  const device = {
    id,
    slug,
    name: e.name.trim(),
    brandId: e.brandId,
    categoryId: e.categoryId,
    series: e.series?.trim() || e.name.replace(/\s*\d.*$/, "").trim() || e.name.trim(),
    order: e.order ?? 0,
    ...(Number(e.releaseYear) ? { releaseYear: Number(e.releaseYear) } : {}),
    art: e.art,
    ...photoFields(slug, e.photo?.trim() ?? "", root),
    popular: !!e.popular,
    aliases: (e.aliases ?? []).filter(Boolean),
    ...(rows.length ? { repairs: [...new Set(rows.map((r) => r.repairId).filter((r): r is string => !!r))] } : {}),
    legacyUrls: e.legacyUrls ?? [],
    sources,
    ...(e.seo?.title || e.seo?.description
      ? { seo: { ...(e.seo.title ? { title: e.seo.title } : {}), ...(e.seo.description ? { description: e.seo.description } : {}) } }
      : {}),
    extra: {},
  };
  const priceList = rows.length
    ? {
        deviceId: id,
        sourceUrl: e.priceSource?.sourceUrl ?? `${ORIGIN}${path}/`,
        capturedAt: e.priceSource?.capturedAt ?? today(),
        updatedAt: e.priceSource?.updatedAt ?? today(),
        rows,
      }
    : null;
  return { device, priceList };
}
