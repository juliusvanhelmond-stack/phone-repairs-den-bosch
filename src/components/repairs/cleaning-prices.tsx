import { Clock, Gamepad2, Laptop, Smartphone, Tablet, TabletSmartphone } from "lucide-react";
import { RaisedEuro } from "@/components/repairs/row-badges";
import { tidy } from "@/lib/utils";

const isMac = (l: string) => /macbook/i.test(l);
const isSwitch = (l: string) => /switch/i.test(l);
const icon = (l: string) => (isMac(l) ? Laptop : /foldable/i.test(l) ? TabletSmartphone : /tablet/i.test(l) ? Tablet : isSwitch(l) ? Gamepad2 : Smartphone);

/** Cleaning price and turnaround per device; prices come from the CMS page "waterschade-reparatie-phone-repairs". */
export function CleaningPrices({
  prices,
  locale,
  turnaround,
  footnote,
}: {
  prices: { label: string; price: string }[];
  locale: "nl" | "en";
  /** Same turnaround for every row (motherboard page); water damage differs per device. */
  turnaround?: string;
  footnote?: string;
}) {
  const t = (nl: string, en: string) => (locale === "nl" ? nl : en);
  // Nintendo Switch always last, MacBook just before it (Martijn, 2026-12-30).
  const rank = (l: string) => (isSwitch(l) ? 2 : isMac(l) ? 1 : 0);
  const rows = [...prices].sort((a, b) => rank(a.label) - rank(b.label));
  return (
    <div className="@container mt-5 text-base">
      <ul className="grid border-t border-line @3xl:grid-cols-2 @3xl:gap-x-12">
        {rows.map((r) => {
          const Icon = icon(r.label);
          return (
            <li key={r.label} className="flex items-center gap-3 border-b border-line py-3.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-strong">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{r.label.replace(/\s*(chemische reiniging|chemical cleaning)\s*/i, "")}</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
                  <Clock className="size-3.5 shrink-0" aria-hidden />
                  {/* shortcut: turnaround lives here and in lib/repair-duration.ts, change both. */}
                  {tidy(turnaround ?? (isMac(r.label) ? t("2 tot 4 werkdagen", "2 to 4 working days") : t("1-2 werkdagen", "1-2 working days")))}
                </span>
              </span>
              <span className="shrink-0 text-price font-bold text-ink tabular-nums"><RaisedEuro price={r.price} /></span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 max-w-read text-sm text-pretty hyphens-none whitespace-pre-line text-muted">
        {tidy(footnote ?? t("Doorlooptijd is een gemiddelde, uitgezonderd zon- en feestdagen.", "Turnaround times are averages, excluding Sundays and public holidays."))}
      </p>
    </div>
  );
}
