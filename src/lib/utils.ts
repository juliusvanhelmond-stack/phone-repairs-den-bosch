import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge about the custom type scale so `text-headline` is not
// mistaken for a colour and dropped next to `text-ink`.
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["display", "headline", "title", "price"] }] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Keeps names and ranges on one line: "15 Pro Max", "Den Bosch" and "20 uur" with hard spaces, "3-5" and "e-mail" with word joiners.
 * For shown text only (not for metadata or links). Anything but a string passes through.
 */
export function tidy<T>(text: T): T {
  if (typeof text !== "string") return text;
  return text
    .replace(/\bDen Bosch\b/g, "Den\u00a0Bosch")
    .replace(/\b(\w?\d+\w?|Pro) (?=(Pro|Plus|Max|Ultra|mini|Air|FE|Lite)\b)/g, "$1\u00a0")
    .replace(/(\d) (?=uur\b)/g, "$1\u00a0")
    .replace(/\be-(?=mail)/gi, "$&\u2060")
    .replace(/(\d)([-–])(?=\d)/g, "$1\u2060$2\u2060") as T;
}

/**
 * CMS paragraph with its own small heading: a short first line without closing punctuation, then a full sentence on the
 * next line (Martijn, 2026-12-31). Asterisks around the first line are allowed, not needed. An address or a wrapped sentence is no heading.
 */
export function splitHeading(paragraph: string): { title?: string; text: string } {
  const [, title, text] = /^\s*\*{0,2}([^\n]{1,60}?)\*{0,2}[^\S\n]*\n\s*(\p{Lu}[\s\S]*[.!?])\s*$/u.exec(paragraph) ?? [];
  return title && !/[.,;:!?]$/.test(title) ? { title, text } : { text: paragraph };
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
 * capacity of 95% to 100%, a new Apple Service Pack one 100% (2026-12-25). Matched on the row so devices added in the CMS get it too.
 */
export function priceRowNote(row: { label: string; repairId: string | null; premiumBattery?: boolean }): { nl: string; en: string } | null {
  if (row.repairId === "batterij-vervangen" && /\bpulled\b/i.test(row.label)) {
    return { nl: "Batterijcapaciteit 95% tot 100%", en: "Battery capacity 95% to 100%" };
  }
  if (row.repairId === "batterij-vervangen" && (row.premiumBattery || PREMIUM_BATTERY.test(row.label))) {
    return { nl: "Batterijcapaciteit 98% tot 100%", en: "Battery capacity 98% to 100%" };
  }
  if (row.repairId === "batterij-vervangen" && /apple service ?pack/i.test(row.label)) {
    return { nl: "Batterijcapaciteit 100%", en: "Battery capacity 100%" };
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
 * Services without a part: no service pack note.
 */
export const NO_PART = /software|reinig|schoonmaken|moederbord onderzoek|andere reparaties|^melding|^koelpasta|vergrendeling|gegevens overzetten/i;

/** A quality with a badge of its own. */
const OTHER_QUALITY = /pulled|refurbished|soft oled|premium batterij/i;

/**
 * Every part of a non-Apple device reads "... (origineel <merk> service pack, zoals <merk> vereist)" (client
 * request 2026-12-22); a note already typed in the CMS is moved into the brackets, never doubled.
 */
export function servicePackLabel(label: string, repairId: string | null | undefined, brand: { id: string; name: string }): string {
  if (brand.id === "apple" || !repairId || repairId === "waterschade" || NO_PART.test(label)) return label;
  // Poco and Redmi parts are Xiaomi's.
  const maker = brand.id === "poco" || brand.id === "redmi" ? "Xiaomi" : brand.name;
  const bare = label
    .replace(/\(?(origineel )?([a-z]+ )?service ?pack( scherm)?(, zoals [a-z]+ vereist)?\)?\.?/gi, "")
    .replace(/\borigineel\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  // The note follows the part name, before a longer explanation ("– beide ...", "(frame mag ...)").
  const at = bare.search(/ – | \((frame mag|alleen mogelijk)/i);
  const [name, rest] = at < 0 ? [bare, ""] : [bare.slice(0, at), bare.slice(at)];
  return `${name} (origineel ${brand.name} service pack, zoals ${maker} vereist)${rest}`;
}

/**
 * priceRowDisplay for all rows of one device. When two rows would both read "Scherm vervangen" (one with
 * and one without the frame, e.g. Asus ROG Phone 6 Pro), the frame row says "Scherm en frame vervangen".
 */
export function priceRowsDisplay<T extends { label: string; original?: boolean; repairId?: string | null }>(
  rows: T[],
  brand: { id: string; name: string },
): (T & { original: boolean })[] {
  const shown = rows.map((r) => ({ ...r, ...priceRowDisplay(r.label, r.original) }));
  // Compared without the pack note, so it does not hide that two rows share a name.
  const names = shown.map((r) => r.label.replace(/ \(?origineel [a-z]+ service ?pack.*$/i, ""));
  return shown.map((r, i) => {
    const frameRow = names[i] === "Scherm vervangen" && /\bframe\b/i.test(rows[i].label) && names.some((n, j) => j !== i && n === "Scherm vervangen");
    const label = frameRow ? r.label.replace("Scherm vervangen", "Scherm en frame vervangen") : r.label;
    const named = servicePackLabel(label, r.repairId, brand);
    // A row that names the maker's service pack always carries the "Origineel" badge, also when the CMS switch is off (Martijn, 2026-12-30).
    return { ...r, label: named, original: r.original || (brand.id !== "apple" && /service pack/i.test(named) && !OTHER_QUALITY.test(label)) };
  });
}

/**
 * Part-quality links in price rows ("origineel pulled", "origineel Apple service pack", "Phone Repairs Soft
 * OLED"): since the client request of 2026-12-02 they are not underlined in the label; the "Origineel" and
 * "Premium Soft OLED" badges link to the explanation page instead.
 */
export const QUALITY_LINK = /^((origineel )?(pulled|apple service pack)|(phone repairs )?(premium )?soft oled\+?|premium oled|premium batterij)$/i;
/** Non-Apple iPhone battery option (client request 2026-12-24): the CMS switch, or its label. */
export const PREMIUM_BATTERY = /premium batterij/i;
export const SOFT_OLED_PAGE = "/iphone-premium-oled-scherm";
/** New (service pack) and pulled Apple screens and batteries explained. */
export const APPLE_SCREEN_PAGE = "/iphone-origineel-apple-scherm";
export const APPLE_BATTERY_PAGE = "/iphone-originele-apple-batterij";
/** Explanation page for water damage repairs (kept on its original URL). */
export const WATER_DAMAGE_PAGE = "/waterschade-reparatie-phone-repairs";

type BadgeRow = { label: string; repairId: string | null; original: boolean; originalPulled?: boolean; softOled?: boolean; premiumBattery?: boolean; waterschade?: boolean; links?: { text: string; href: string }[] };
export const isApple = (device: { brandId: string }) => device.brandId === "apple";

/**
 * Link of each badge a price row shows ("Waterschade", "Origineel", "Premium Soft OLED"), the same on the device page
 * and in the search (client requests 2026-12-14/15): the row's own quality link first, else the explanation page.
 * Apple screens and batteries, new and pulled, always go to their own page (Martijn, 2026-12-31); a refurbished screen is neither.
 */
export function badgeLinks(row: BadgeRow, device: { brandId: string; categoryId: string }) {
  const quality = (which: RegExp) =>
    row.links?.find((l) => QUALITY_LINK.test(l.text) && which.test(l.text))?.href.replace(/^https:\/\/www\.phonerepairs\.nl/, "");
  const applePart = !isApple(device)
    ? undefined
    : row.repairId === "batterij-vervangen"
      ? APPLE_BATTERY_PAGE
      : row.repairId === "scherm-vervangen" && !/refurbished/i.test(row.label)
        ? APPLE_SCREEN_PAGE
        : undefined;
  const originalPage = isApple(device) ? "/iphone-onderdelen-kalibreren" : "/originele-onderdelen-phone-repairs";
  return {
    apple: isApple(device),
    waterschade: row.waterschade ? WATER_DAMAGE_PAGE : undefined,
    original: row.original ? (applePart ?? quality(/^origineel/i) ?? originalPage) : undefined,
    originalPulled: row.originalPulled ? (applePart ?? quality(/^origineel/i) ?? originalPage) : undefined,
    softOled: row.softOled ? (quality(/oled/i) ?? SOFT_OLED_PAGE) : undefined,
    premiumBattery: row.premiumBattery ? "/iphone-batterij-vervanging" : undefined,
  };
}


/**
 * Heading, part and explanation of a part option in the finder (client request 2026-12-13): "Origineel",
 * "Origineel pulled" or "Premium Soft OLED" instead of the whole row label in bold. The part is left
 * out when it is just "... vervangen"; the explanation is the row's own wording.
 */
export function qualityOption(row: { label: string; original?: boolean; softOled?: boolean; premiumBattery?: boolean }, apple = false) {
  const { label } = row;
  const note = /\((origine(?:el|le) (?:scherm|batterij|camera's|module)[^)]*)\)/i.exec(label)?.[1];
  // Brackets around the pack note stay with it (client request 2026-12-22).
  const pack = /\(?(origineel )?([a-z]+ )?service ?pack( scherm)?(, zoals [a-z]+ vereist)?\)?/i.exec(label)?.[0];
  const title = /\bpulled\b/i.test(label)
    ? "Origineel pulled"
    : row.softOled || /soft oled/i.test(label)
      ? "Premium Soft OLED"
      : row.premiumBattery || PREMIUM_BATTERY.test(label)
        ? "Premium batterij"
        : /\brefurbished\b/i.test(label)
        ? "Origineel Refurbished"
        : pack || row.original
          ? "Origineel"
          : null;
  if (!title) return { title: label, part: "", rest: "", info: "" };
  const rest = label
    .replace(/\(origine(?:el|le) (?:scherm|batterij|camera's|module)[^)]*\)/i, "")
    .replace(pack ?? "", "")
    .replace(/(phone repairs )?(premium )?soft oled\+?|premium batterij|(origineel )?(pulled|refurbished)|\borigine(el|le)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  const info = title === "Premium Soft OLED" ? "Het alternatieve scherm. Premium Soft OLED biedt diepe zwarttinten, hoog contrast en bijna originele beeldkwaliteit voor een scherpe prijs"
    : title === "Premium batterij" ? "De alternatieve Premium batterij biedt betrouwbare prestaties, een lange gebruiksduur en bijna originele kwaliteit voor een scherpe prijs"
    : (note ?? pack ?? "");
  return {
    // Apple devices (iPhone, iPad, MacBook) name the maker: "Origineel Apple", "Origineel Apple pulled" (client request 2026-12-24).
    title: apple ? title.replace(/^Origineel(?= pulled$|$)/, "Origineel Apple") : title,
    part: /^[a-z]+ vervangen\.?$/i.test(rest) ? "" : rest,
    rest,
    info: info.charAt(0).toUpperCase() + info.slice(1),
  };
}

/** SIM card holder (not the card reader): 5 minutes, and second to last in "Overige reparaties" (client requests 2026-12-22). */
export const SIM_HOLDER = /sim ?(kaart ?)?(houder|tray)/i;
