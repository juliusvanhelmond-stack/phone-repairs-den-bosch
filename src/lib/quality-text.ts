import { translateLabel } from "@/lib/translate-label";
import { NO_PART, qualityOption } from "@/lib/utils";

const EN_INFO: Record<string, string> = {
  "Premium Soft OLED":
    "Our alternative screen. Premium Soft OLED offers deep blacks, high contrast and almost original picture quality at a sharp price",
  "Premium batterij": "Our alternative Premium battery offers reliable performance, long battery life and almost original quality at a sharp price",
};

/**
 * The delivery sentence behind another brand's service pack part, naming the maker from the row's own pack note
 * (client request 2026-12-29, as on iPhone). Empty for every other row.
 */
export function packDelivery(label: string, locale: "nl" | "en") {
  const maker = /service pack, zoals ([^)]+?) vereist\)/i.exec(label)?.[1];
  if (!maker) return "";
  return locale === "en" ? `Supplied to us directly by ${maker}, new in the factory packaging.` : `Direct vanuit ${maker} aan ons geleverd, nieuw uit de fabrieksverpakking.`;
}

/**
 * Name, part and explanation of a part quality as shown on the site, in the finder and in the device page's price
 * list (client request 2026-12-25: the same wording in both).
 */
export function qualityText(
  row: Parameters<typeof qualityOption>[0] & { repairId?: string | null },
  apple: boolean,
  locale: "nl" | "en",
) {
  const q = qualityOption(row, apple);
  // Every quality row starts with the part, "Scherm vervangen", then the explanation (client report 2026-12-25).
  const part = q.rest.replace(/\.$/, "");
  const en = locale === "en";
  const title = en ? q.title.replace(/^Origineel/, "Original").replace("Premium batterij", "Premium battery") : q.title;
  const enInfo = en ? (EN_INFO[q.title] ?? (q.info && translateLabel(q.info))) : "";
  const info = en ? enInfo.charAt(0).toUpperCase() + enInfo.slice(1) : q.info;
  // Every original Apple part is named in the text: "Batterij vervangen origineel Apple service pack" (client request
  // 2026-12-25). Services and water damage have no part; a row the CMS does not mark as original never gets the words.
  const isPart = row.repairId && row.repairId !== "waterschade" && !NO_PART.test(row.label) && !/earpods|face id reparatie/i.test(row.label) && !/afkomstig/i.test(q.info);
  let line: string | null = null;
  if (apple && q.title === "Origineel Apple" && isPart) {
    const rest = q.rest.replace(/\bnieuw\b/i, "").trim();
    const name = (en ? translateLabel(rest).replace(/\s*\breplacement\b/i, "") : rest.replace(/\s*\bvervangen\b\.?/i, ""))
      .replace(/\s+/g, " ")
      .replace(/\s*\b(defect|faulty)\b/i, "")
      .replace("LCD. ", "LCD ")
      .replace(/[.\s]+$/, "")
      // A leading complaint moves behind the part like the others (client report 2026-12-25).
      .replace(/^(geen\/slecht beeld|no\/poor image) (.+)$/i, "$1, $2");
    // A complaint goes at the end: "Oorluidspreker vervangen origineel Apple service pack (ik hoor mijn gesprekspartner niet)".
    const [, complaint, partName = name] = /^(.*(?: niet| niet goed|n't hear .*|n't hear me|not working)|geen\/slecht beeld|no\/poor image), (.+)$/i.exec(name) ?? [];
    const pack = `${en ? ", original" : " origineel"} Apple service pack`;
    const [, part1 = partName, from = ""] = /^(.*?)( \((?:vanafprijs|from price)\))$/i.exec(partName) ?? [];
    line = `${part1.charAt(0).toUpperCase()}${part1.slice(1)} ${en ? "replacement" : "vervangen"}${from}${pack}${complaint ? ` (${complaint})` : ""}. ${
      // Client request 2026-12-27: behind every original Apple service pack repair.
      en ? "Supplied to us directly by Apple, new in the factory packaging." : "Direct vanuit Apple aan ons geleverd, nieuw uit de fabrieksverpakking."
    }`;
  }
  // Client request 2026-12-27: every pulled Apple part is named as an Apple part.
  const shownInfo = apple
    ? info
        .replace(/^(originee?le?) (?=(scherm|batterij|camera's|module) afkomstig)/i, "$1 Apple ")
        .replace(/^(original) (?=(screen|battery|cameras|module) from a dismantled)/i, "$1 Apple ")
    : info;
  // Every other quality reads as one running text too, as the service pack does (client request 2026-12-27).
  // A row the shop named after the quality only ("Premium Soft OLED") takes the part from its repair.
  const rest = q.rest.replace(/\.$/, "") || (row.repairId === "batterij-vervangen" ? "Batterij vervangen" : "Scherm vervangen");
  if (q.title !== "Origineel Apple" && (info || q.title === "Origineel Refurbished")) {
    if (q.title === "Origineel") {
      // Other brands: the label already carries "(origineel <merk> service pack, …)" behind the part name.
      line = `${(en ? translateLabel(row.label) : row.label).replace(/\.$/, "")}. ${packDelivery(row.label, locale)}`.trim();
    } else {
      const name = q.title === "Origineel pulled" && apple ? "origineel Apple pulled" : q.title.replace(/^Origineel/, "origineel");
      const shownName = en ? `, ${name.replace(/^origineel/, "original").replace("Premium batterij", "Premium battery")}` : ` ${name}`;
      line = `${en ? translateLabel(rest) : rest}${shownName}.${shownInfo ? ` ${shownInfo.replace(/\.$/, "")}.` : ""}`;
    }
  }
  return { title, part: en ? part && translateLabel(part) : part, info: shownInfo, line };
}
