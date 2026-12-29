/**
 * How long a price row's repair takes, shown above its description (client rules 2026-12-15):
 * water damage 1-2 working days on phones, tablets and Switch, 2 to 4 on MacBooks, Sundays and public holidays excluded (client 2026-12-27); MacBooks and tablets 2 hours (client 2026-12-20); a full iPhone back 1 hour (client 2026-12-25), the midframe
 * variants 2 hours; the inner screen of a foldable 60
 * minutes; the rest 30, including every iPhone camera and charging port (client 2026-12-25).
 * SIM card holders 5 minutes. Motherboard repairs 3-5 working days, diagnosis 2-3 (client 2026-12-29, motherboard 3-5 since later that day).
 * Game consoles (Switch): every other repair 2 hours. Accessories get no time.
 */
import { SIM_HOLDER } from "@/lib/utils";

export type RepairDuration = { nl: string; en: string; noteNl?: string; noteEn?: string; summaryNl?: string; summaryEn?: string };

type Device = { art: string; categoryId: string };
type Row = { repairId: string | null; label: string };

const MAC_HOURS: RepairDuration = { nl: "2 uur", en: "2 hours" };

export function repairDuration(device: Device, row: Row): RepairDuration | null {
  if (!row.repairId) return null;
  if (SIM_HOLDER.test(row.label)) return { nl: "5 minuten", en: "5 minutes" };
  const water = row.repairId === "waterschade" || /waterschade|vochtschade|vloeistof/i.test(row.label);
  if (water) {
    const note = { noteNl: "(uitgezonderd zon- en feestdagen)", noteEn: "(excluding Sundays and public holidays)" };
    return device.categoryId === "laptop"
      ? { nl: "2 tot 4 werkdagen", en: "2 to 4 working days", ...note }
      : { nl: "1-2 werkdagen", en: "1-2 working days", ...note };
  }
  if (/^moederbord onderzoek/i.test(row.label))
    return {
      nl: "2-3 werkdagen",
      en: "2-3 working days",
      noteNl: "(exclusief weekenden en feestdagen)",
      noteEn: "(excluding weekends and public holidays)",
    };
  if (/moederbord/i.test(row.label))
    return {
      nl: "3-5 werkdagen",
      en: "3-5 working days",
      noteNl: "(doorlooptijd voor de meeste moederbordreparaties, exclusief weekenden en feestdagen)",
      noteEn: "(turnaround for most motherboard repairs, excluding weekends and public holidays)",
      summaryNl: "doorlooptijd voor de meeste moederbordreparaties: 3-5 werkdagen",
      summaryEn: "most motherboard repairs take 3-5 working days",
    };
  if (device.categoryId === "console") return { nl: "2 uur", en: "2 hours" }; // all consoles are Switches; every other repair 2 hours (client 2026-12-20)
  if (device.categoryId === "laptop" || device.categoryId === "tablet") return MAC_HOURS; // laptops are all MacBooks
  if (/^volledige achterkant vervangen \(incl\. knoppen, oplaadpoort/i.test(row.label)) return { nl: "1 uur", en: "1 hour" };
  if (/volledige achterkant|midframe/i.test(row.label)) return MAC_HOURS;
  if (
    row.repairId === "scherm-vervangen" &&
    !/buiten/i.test(row.label) &&
    (device.art === "phone-foldable" || device.art === "phone-flip")
  )
    return { nl: "60 minuten", en: "60 minutes" };
  return { nl: "30 minuten", en: "30 minutes" };
}
