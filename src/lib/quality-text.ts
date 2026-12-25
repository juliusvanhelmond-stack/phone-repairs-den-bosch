import { translateLabel } from "@/lib/translate-label";
import { NO_PART, qualityOption } from "@/lib/utils";

const EN_INFO: Record<string, string> = {
  "Premium Soft OLED":
    "The best alternative screen.\nPremium Soft OLED offers deep blacks, high contrast and almost original picture quality at a sharp price",
  "Premium batterij": "The best alternative Premium battery offers reliable performance, long battery life and almost original quality at a sharp price",
};

/**
 * Name, part and explanation of a part quality as shown on the site, in the finder and in the device page's price
 * list (client request 2026-12-25: the same wording in both).
 */
export function qualityText(
  row: Parameters<typeof qualityOption>[0] & { repairId?: string | null },
  apple: boolean,
  locale: "nl" | "en",
  keepPart = false,
) {
  const q = qualityOption(row, apple);
  // Under a mixed heading ("Overige reparaties") the part name is the only thing that says what is replaced.
  const part = (keepPart ? q.rest : q.part).replace(/\.$/, "");
  const en = locale === "en";
  const title = en ? q.title.replace(/^Origineel/, "Original").replace("Premium batterij", "Premium battery") : q.title;
  const enInfo = en ? (EN_INFO[q.title] ?? (q.info && translateLabel(q.info))) : "";
  const info = en ? enInfo.charAt(0).toUpperCase() + enInfo.slice(1) : q.info;
  // Every original Apple part is named in the text: "Origineel Apple service pack batterij" (client request 2026-12-25).
  // Services and water damage have no part; a row the CMS does not mark as original never gets the words.
  const isPart = row.repairId && row.repairId !== "waterschade" && !NO_PART.test(row.label) && !/earpods|face id reparatie/i.test(row.label) && !/afkomstig/i.test(q.info);
  let line: string | null = null;
  if (apple && q.title === "Origineel Apple" && isPart) {
    const rest = q.rest.replace(/\bnieuw\b/i, "").trim();
    const name = (en ? translateLabel(rest).replace(/\s*\breplacement\b/i, "") : rest.replace(/\s*\bvervangen\b\.?/i, ""))
      .replace(/\s+/g, " ")
      .replace(/[.\s]+$/, "")
      // A complaint goes behind the part: "oorluidspreker (ik hoor mijn gesprekspartner niet)".
      .replace(/^(.*(?: niet| niet goed|n't hear .*|n't hear me|not working)), (.+)$/i, "$2 ($1)");
    // "Face ID" keeps its capital.
    const noun = /^(?!Face ID|Touch ID|Siri )[A-Z][a-z]/.test(name) ? name.charAt(0).toLowerCase() + name.slice(1) : name;
    line = `${title} service pack ${noun}`;
  }
  return { title, part: en ? part && translateLabel(part) : part, info, line };
}
