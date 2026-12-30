import { z } from "zod";
import accessoriesJson from "../data/generated/accessories.json";
import pageJson from "../content/accessoires-pagina.json";
import type { Locale } from "./i18n";

/**
 * Accessories the shop sells (client request 2026-12-02), edited in the CMS ("Accessoires").
 * Shown as the shop typed them; the English page uses nameEn/descriptionEn where filled in.
 */
const accessorySchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  price: z.string().optional(),
  image: z.string().startsWith("/images/accessoires/").optional(),
  description: z.string().optional(),
  nameEn: z.string().optional(),
  descriptionEn: z.string().optional(),
  order: z.number(),
});
export type Accessory = z.infer<typeof accessorySchema>;

export const accessories: Accessory[] = z.array(accessorySchema).parse(accessoriesJson);

/** The page and its menu links exist only once the shop has added an article. */
export const hasAccessories = accessories.length > 0;
export const ACCESSORIES_PATH = "/accessoires";

/** Name and description in this language; a description never repeats the name above it (Martijn, 2026-12-30). */
export function localizeAccessory(a: Accessory, locale: Locale): Accessory {
  const { name, description } = locale === "en" ? { name: a.nameEn ?? a.name, description: a.descriptionEn ?? a.description } : a;
  const rest = description?.toLowerCase().startsWith(name.toLowerCase()) ? description.slice(name.length).replace(/^[\s,.:;-]+/, "") : description;
  return { ...a, name, description: rest && rest.charAt(0).toUpperCase() + rest.slice(1) };
}

type PageText = { title: string; intro: string };
export function accessoriesPageText(locale: Locale) {
  const nl = pageJson as PageText & { en?: Partial<PageText> };
  const pick = (k: keyof PageText) => (locale === "en" && nl.en?.[k]?.trim()) || nl[k] || "";
  return { title: pick("title"), intro: pick("intro") };
}
