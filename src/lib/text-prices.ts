import priceListsJson from "@/data/generated/price-lists.json";
import landingPagesJson from "@/data/generated/landing-pages.json";
import { site } from "@/lib/site";
import { hoursText } from "@/lib/text-hours";
import { SIM_HOLDER } from "@/lib/utils";

// Typed here: the type TypeScript reads from the JSON changes with every CMS edit.
const pages = landingPagesJson as unknown as { id: string; sections: { prices: { label: string; price: string }[] }[] }[];
const lists = priceListsJson as unknown as { deviceId: string; rows: { label: string; amount: number | null }[] }[];

/** Amounts in the rate tables of a CMS page. */
const table = (pageId: string, label = /./) =>
  pages
    .filter((p) => p.id === pageId)
    .flatMap((p) => p.sections.flatMap((s) => s.prices))
    .filter((r) => label.test(r.label))
    .flatMap((r) => Number(/€\s?([\d.]+)/.exec(r.price)?.[1].replace(".", "")) || []);
/** Amounts in the device price lists. */
const devices = (id: RegExp, label = /./) =>
  lists.filter((l) => id.test(l.deviceId)).flatMap((l) => l.rows.flatMap((r) => (label.test(r.label) && r.amount) || []));

const WATER = "waterschade-reparatie-phone-repairs";
const SOURCES: Record<string, () => number[]> = {
  "waterschade": () => table(WATER),
  "waterschade-telefoon": () => table(WATER, /^telefoon chemische/i),
  "waterschade-foldable": () => table(WATER, /foldable/i),
  "waterschade-tablet": () => table(WATER, /^tablet/i),
  "waterschade-macbook": () => table(WATER, /^macbook/i),
  "waterschade-switch": () => table(WATER, /switch/i),
  "moederbord-onderzoek": () => table("moederbord-reparatie-den-bosch"),
  "oplaadpoort-schoonmaken": () => table("telefoon-en-tablet-hulp", /oplaadpoort/i),
  "iphone-laagste": () => devices(/^iphone/),
  "oppo-simkaarthouder": () => devices(/^oppo/, SIM_HOLDER),
};

/**
 * Amounts in running text that follow the shop's price lists (Martijn, 2026-12-30): "{prijs:waterschade|€60}" becomes
 * the lowest current price of that source. The amount after the bar shows when the source has no price (row renamed or deleted).
 * A typed "€ 12" becomes "€12", as in the price lists. "{openingstijden}" becomes the closing times from the CMS (Dutch).
 */
export const withPrices = <T>(json: T): T =>
  JSON.parse(
    JSON.stringify(json).replace(/\{prijs:([a-z-]+)\|([^{}|"]*)\}/g, (_, key: string, typed: string) => {
      const amounts = SOURCES[key]?.() ?? [];
      return amounts.length ? `€${Math.min(...amounts)}` : typed;
    }).replace(/\{openingstijden\}/g, hoursText(site.openingHours.days)).replace(/€\s(?=\d)/g, "€"),
  );
