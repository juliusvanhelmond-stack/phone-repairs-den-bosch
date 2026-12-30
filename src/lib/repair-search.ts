import { matchesWord } from "@/lib/damage-search";

/**
 * Repair words in the search bar ("iphone 15 pro scherm", "accu s24", "wat kost een batterij"): the words left over
 * search for the device, the repair opens at its price (client choice 2026-12-29).
 */
const REPAIRS: Record<string, { long: string[]; exact: string[] }> = {
  "scherm-vervangen": { long: ["scherm", "beeldscherm", "display", "screen", "touchscreen", "gebarsten", "cracked"], exact: ["glas", "glass", "lcd", "oled", "barst", "barsten"] },
  "batterij-vervangen": { long: ["batterij", "battery", "batterie"], exact: ["accu", "akku", "bat", "batt"] },
  "oplaadpoort-repareren": { long: ["oplaadpoort", "laadpoort", "opladen", "laadconnector", "charging", "charger", "connector"], exact: ["port", "poort", "laadt", "oplaad", "oplaadpunt", "usb", "usbc"] },
  "camera-repareren": { long: ["camera", "kamera", "cameralens"], exact: ["lens"] },
  "achterkant-vervangen": { long: ["achterkant", "achterglas", "achterzijde", "backcover", "backglass"], exact: ["back", "rear"] },
  "toetsenbord-vervangen": { long: ["toetsenbord", "keyboard"], exact: [] },
  "overige-reparaties": { long: ["speaker", "luidspreker", "microfoon", "microphone"], exact: ["knop", "button"] },
};
const ASK = new Set("prijs prijzen kost kosten kostprijs price prices cost costs reparatie reparaties repareren repair repairs vervangen vervanging replace replacement fix kapot kapotte gebroken broken defect defecte stuk maken gaat valt start leeg zwart opstarten mijn my doet werkt".split(" "));
const FILLER = new Set("wat hoeveel is een het de van voor mijn nieuw nieuwe laten doet niet werkt aan how much does the my for of new not working cover in op uit er snel meer beeld".split(" "));

export function repairSearch(query: string): { repairId?: string; asked: boolean; rest: string } {
  const words = query.split(/\s+/).filter(Boolean);
  const plain = words.map((w) => w.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, ""));
  const repairOf = (w: string) => Object.keys(REPAIRS).find((id) => matchesWord(w, REPAIRS[id].long, REPAIRS[id].exact));
  // "Switch OLED" is a model, not a screen.
  const found = plain.map((w, i) => (ASK.has(w) || (w === "oled" && plain[i - 1] === "switch") ? undefined : repairOf(w)));
  // "camera glas" and "achterkant glas" mean the camera and the back: the more specific word wins over the screen.
  const repairId = found.find((id) => id && id !== "scherm-vervangen") ?? found.find(Boolean);
  const asked = !!repairId || plain.some((w) => ASK.has(w));
  if (!asked) return { asked, rest: query };
  const rest = words.filter((_, i) => !found[i] && !ASK.has(plain[i]) && !FILLER.has(plain[i])).join(" ");
  return { repairId, asked, rest: /^(telefoon|phone|toestel|mobiel|gsm|tablet|laptop)$/i.test(rest) ? "" : rest };
}

/** The query without its last word when that word is the start of a repair word ("iphone 15 pro s"), so results stay while typing. */
export function withoutHalfRepairWord(query: string): string | null {
  const [, start, last] = /^(.*\S)\s+([a-z]+)$/i.exec(query.trim()) ?? [];
  const all = [...ASK, ...Object.values(REPAIRS).flatMap((r) => [...r.long, ...r.exact])];
  return last && all.some((w) => w.startsWith(last.toLowerCase())) ? start : null;
}
