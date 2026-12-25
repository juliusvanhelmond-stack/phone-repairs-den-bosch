import { translateLabel } from "@/lib/translate-label";
import { qualityOption } from "@/lib/utils";

const EN_INFO: Record<string, string> = {
  "Premium Soft OLED":
    "The best alternative screen.\nPremium Soft OLED offers deep blacks, high contrast and almost original picture quality at a sharp price",
  "Premium batterij": "The best alternative Premium battery offers reliable performance, long battery life and almost original quality at a sharp price",
};

/**
 * Name, part and explanation of a part quality as shown on the site, in the finder and in the device page's price
 * list (client request 2026-12-25: the same wording in both).
 */
export function qualityText(row: Parameters<typeof qualityOption>[0], apple: boolean, locale: "nl" | "en", keepPart = false) {
  const q = qualityOption(row, apple);
  // Under a mixed heading ("Overige reparaties") the part name is the only thing that says what is replaced.
  const part = (keepPart ? q.rest : q.part).replace(/\.$/, "");
  if (locale === "nl") return { title: q.title, part, info: q.info };
  const info = EN_INFO[q.title] ?? (q.info && translateLabel(q.info));
  return {
    title: q.title.replace(/^Origineel/, "Original").replace("Premium batterij", "Premium battery"),
    part: part && translateLabel(part),
    info: info.charAt(0).toUpperCase() + info.slice(1),
  };
}
