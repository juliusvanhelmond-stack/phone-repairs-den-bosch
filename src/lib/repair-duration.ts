/**
 * How long a price row's repair takes, shown above its description (client rules 2026-12-15):
 * water damage 3 hours on phones, tablets and Switch (client 2026-12-23), 2 to 4 working days on MacBooks; MacBooks and tablets 2 hours (client 2026-12-20); a full iPhone back or midframe 2 hours; the inner screen of a foldable, Face ID / front camera, original rear cameras and the iPhone charging port (Apple service pack) 60
 * minutes; the rest 30.
 * SIM card holders 5 minutes. Game consoles (Switch): every repair 2 hours. Accessories and
 * other motherboard work get no time.
 */
import { SIM_HOLDER } from "@/lib/utils";

export type RepairDuration = { nl: string; en: string; noteNl?: string; noteEn?: string };

type Device = { art: string; categoryId: string };
type Row = { repairId: string | null; label: string };

const MAC_HOURS: RepairDuration = { nl: "2 uur", en: "2 hours" };

export function repairDuration(device: Device, row: Row): RepairDuration | null {
  if (!row.repairId) return null;
  if (SIM_HOLDER.test(row.label)) return { nl: "5 minuten", en: "5 minutes" };
  if (/^moederbord onderzoek/i.test(row.label))
    return {
      nl: "2-5 werkdagen",
      en: "2-5 working days",
      noteNl: "(exclusief weekenden en feestdagen)",
      noteEn: "(excluding weekends and public holidays)",
    };
  const water = row.repairId === "waterschade" || /waterschade|vochtschade|vloeistof/i.test(row.label);
  if (water && device.categoryId !== "laptop") return { nl: "3 uur", en: "3 hours" };
  if (device.categoryId === "console") return { nl: "2 uur", en: "2 hours" }; // all consoles are Switches; every repair 2 hours (client 2026-12-20)
  if (water)
    return {
      nl: "2 tot 4 werkdagen",
      en: "2 to 4 working days",
      noteNl: "(exclusief weekenden en feestdagen)",
      noteEn: "(excluding weekends and public holidays)",
    };
  if (/moederbord/i.test(row.label))
    return device.categoryId === "console"
      ? {
          nl: "2 tot 7 werkdagen",
          en: "2 to 7 working days",
          noteNl: "(exclusief weekenden en feestdagen)",
          noteEn: "(excluding weekends and public holidays)",
        }
      : null;
  if (device.categoryId === "laptop" || device.categoryId === "tablet") return MAC_HOURS; // laptops are all MacBooks
  if (/volledige achterkant|midframe/i.test(row.label)) return MAC_HOURS;
  if (/face id true depth camera|camera's aan de achterkant origineel (pulled|apple service pack)|^oplaadpoort vervangen (origineel )?apple service pack/i.test(row.label))
    return { nl: "60 minuten", en: "60 minutes" };
  if (
    row.repairId === "scherm-vervangen" &&
    !/buiten/i.test(row.label) &&
    (device.art === "phone-foldable" || device.art === "phone-flip")
  )
    return { nl: "60 minuten", en: "60 minutes" };
  return { nl: "30 minuten", en: "30 minutes" };
}
