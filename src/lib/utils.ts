import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge about the custom type scale so `text-headline` is not
// mistaken for a colour and dropped next to `text-ink`.
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["display", "headline", "title"] }] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const formatters = Object.fromEntries(
  (["nl", "en"] as const).flatMap((locale) =>
    [0, 2].map((digits) => [
      `${locale}${digits}`,
      new Intl.NumberFormat(locale === "nl" ? "nl-NL" : "en-GB", {
        style: "currency",
        currency: "EUR",
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }),
    ]),
  ),
);
/** Euro amount in the visitor's language; whole euros without cents (€ 210 / €210, € 59,95). */
export const formatEuro = (amount: number, locale: "nl" | "en" = "nl") =>
  formatters[`${locale}${Number.isInteger(amount) ? 0 : 2}`].format(amount);

/** Normalises text for forgiving search: case, accents, spacing and "+" variants. */
export function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\+/g, " plus ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Extra line under a price row (client request 2026-10-29): an original pulled battery has a
 * capacity of 94% to 100%. Matched on the row so devices added in the CMS get it too.
 */
export function priceRowNote(row: { label: string; repairId: string | null }): { nl: string; en: string } | null {
  if (row.repairId === "scherm-vervangen" && /^(?:scherm|screen) \(refurbished\)$/i.test(row.label.trim())) {
    return { nl: "Professioneel gereviseerd origineel OLED-scherm met vernieuwd glas: duurzaam, haarscherp en natuurgetrouw.", en: "Professionally refurbished original OLED screen with renewed glass: durable, crisp and lifelike." };
  }
  if (row.repairId === "batterij-vervangen" && /\bpulled\b/i.test(row.label)) {
    return { nl: "Batterijcapaciteit 94% tot 100%", en: "Battery capacity 94% to 100%" };
  }
  return null;
}

/**
 * Price row label as shown on the site (client request 2026-11-03): the "Origineel" badge follows the
 * row's CMS switch (2026-11-04), or else whether the label mentions "origineel"; screen rows named after the panel
 * ("Scherm, AMOLED vervangen", "Touchscreen / LCD") read "Scherm vervangen". The brand's service pack note in brackets
 * ("(origineel Samsung service pack, zoals Samsung vereist)") is shown again as typed (client request 2026-11-18:
 * leaving it out raised questions from customers).
 */
// Screen rows named after the panel type are shown as "Scherm vervangen" (client requests 2026-11-03).
const SCREEN_LABEL = new RegExp(
  "^(Scherm, (AMOLED|LCD|OLED|QHD AMOLED|OLED 4K|(AMOLED|LCD|OLED|QHD AMOLED|Fluid OLED) en frame|" +
    "Dynamic AMOLED, frame \\/ zijkanten en ultrasonic vingerafdruklezer) vervangen" +
    "|Scherm \\(glas\\) en LCD( \\d+(\\.\\d+)?)? inch vervangen|Scherm \\(glas\\) en LCD vervangen" +
    "|Touchscreen \\/ LCD( vervangen)?|Touchscreen \\/ OLED vervangen)( origineel service pack)?",
  "i",
);

export function priceRowDisplay(label: string, original?: boolean): { label: string; original: boolean } {
  return {
    label: label
      .replace(SCREEN_LABEL, "Scherm vervangen")
      .trim(),
    original: original ?? /\borigine(el|le)\b/i.test(label),
  };
}

/**
 * priceRowDisplay for all rows of one device. When two rows would both read "Scherm vervangen" (one with
 * and one without the frame, e.g. Asus ROG Phone 6 Pro), the frame row says "Scherm en frame vervangen".
 */
export function priceRowsDisplay<T extends { label: string; original?: boolean }>(rows: T[]): (T & { original: boolean })[] {
  const shown = rows.map((r) => ({ ...r, ...priceRowDisplay(r.label, r.original) }));
  return shown.map((r, i) =>
    r.label === "Scherm vervangen" && /\bframe\b/i.test(rows[i].label) && shown.some((o, j) => j !== i && o.label === "Scherm vervangen")
      ? { ...r, label: "Scherm en frame vervangen" }
      : r,
  );
}

/**
 * Part-quality links in price rows ("origineel pulled", "origineel Apple service pack", "Phone Repairs Soft
 * OLED"): since the client request of 2026-12-02 they are not underlined in the label; the "Origineel" and
 * "Soft OLED" badges link to the explanation page instead.
 */
export const QUALITY_LINK = /^(origineel (pulled|apple service pack)|(phone repairs )?soft oled|premium oled)$/i;
export const SOFT_OLED_PAGE = "/iphone-premium-oled-scherm";
/** Explanation page for water damage repairs (kept on its original URL). */
export const WATER_DAMAGE_PAGE = "/waterschade-reparatie-phone-repairs";

type BadgeRow = { repairId: string | null; original: boolean; originalPulled?: boolean; softOled?: boolean; waterschade?: boolean; links?: { text: string; href: string }[] };
/**
 * Link of each badge a price row shows ("Waterschade", "Origineel", "Soft OLED"), the same on the device page
 * and in the search (client requests 2026-12-14/15): the row's own quality link first, else the explanation page.
 */
export function badgeLinks(row: BadgeRow, device: { brandId: string; categoryId: string }) {
  const quality = (which: RegExp) =>
    row.links?.find((l) => QUALITY_LINK.test(l.text) && which.test(l.text))?.href.replace(/^https:\/\/www\.phonerepairs\.nl/, "");
  const originalPage =
    device.brandId !== "apple"
      ? "/originele-onderdelen-phone-repairs"
      : row.repairId === "batterij-vervangen" && device.categoryId === "smartphone"
        ? "/iphone-batterij-vervanging"
        : "/iphone-onderdelen-kalibreren";
  return {
    waterschade: row.waterschade ? WATER_DAMAGE_PAGE : undefined,
    original: row.original ? (quality(/^origineel/i) ?? originalPage) : undefined,
    originalPulled: row.originalPulled ? (quality(/^origineel/i) ?? originalPage) : undefined,
    softOled: row.softOled ? (quality(/oled/i) ?? SOFT_OLED_PAGE) : undefined,
  };
}


/**
 * Heading, part and explanation of a part option in the finder (client request 2026-12-13): "Origineel",
 * "Origineel pulled" or "Soft OLED" instead of the whole row label in bold. The part is left
 * out when it is just "... vervangen"; the explanation is the row's own wording.
 */
export function qualityOption(row: { label: string; original?: boolean; softOled?: boolean }) {
  const { label } = row;
  // The iPhone refurbished row keeps its repair name in the price list; priceRowNote explains the quality.
  if (/^(?:scherm|screen) \(refurbished\)$/i.test(label.trim())) return { title: "Origineel Refurbished", part: "", info: "" };
  const note = /\((origineel scherm[^)]*)\)/i.exec(label)?.[1];
  const pack = /(origineel )?([a-z]+ )?service ?pack( scherm)?(, zoals [a-z]+ vereist)?/i.exec(label)?.[0];
  const title = /\bpulled\b/i.test(label)
    ? "Origineel pulled"
    : row.softOled || /soft oled/i.test(label)
      ? "Soft OLED"
      : /\brefurbished\b/i.test(label)
        ? "Origineel Refurbished"
        : pack || row.original
          ? "Origineel"
          : null;
  if (!title) return { title: label, part: "", info: "" };
  const rest = label
    .replace(/\(origineel scherm[^)]*\)/i, "")
    .replace(pack ?? "", "")
    .replace(/(phone repairs )?soft oled|(origineel )?(pulled|refurbished)|\borigine(el|le)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  const info = title === "Soft OLED" ? "Het beste alternatieve scherm.\nSoft OLED biedt diepe zwarttinten, hoog contrast en bijna originele beeldkwaliteit voor een scherpe prijs" : (note ?? pack ?? "");
  return {
    title,
    part: /^[a-z]+ vervangen$/i.test(rest) ? "" : rest,
    info: info.charAt(0).toUpperCase() + info.slice(1),
  };
}
