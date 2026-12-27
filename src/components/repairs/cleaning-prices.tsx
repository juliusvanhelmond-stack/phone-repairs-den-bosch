import { Clock, Gamepad2, Laptop, Smartphone, Tablet, TabletSmartphone } from "lucide-react";

const icon = (l: string) => (/macbook/i.test(l) ? Laptop : /foldable/i.test(l) ? TabletSmartphone : /tablet/i.test(l) ? Tablet : /switch/i.test(l) ? Gamepad2 : Smartphone);

/** Voorstel: per device the cleaning price and turnaround together. */
export function CleaningPrices({ prices }: { prices: { label: string; price: string }[] }) {
  // Proposal only: Switch €60 (confirmed by Martijn) is not yet in the CMS price list.
  // MacBook always last (client request, 2026-12-27).
  const rows = [...prices, { label: "Nintendo Switch", price: "€60" }].sort((a, b) => Number(/macbook/i.test(a.label)) - Number(/macbook/i.test(b.label)));
  return (
    <div className="mt-5 text-base">
      <ul className="space-y-2.5">
        {rows.map((r) => {
          const Icon = icon(r.label);
          return (
            <li key={r.label} className="flex items-center gap-3 rounded-2xl bg-mist p-4 ring-1 ring-line">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-strong">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{r.label.replace(/\s*chemische reiniging\s*/i, "")}</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
                  <Clock className="size-3.5 shrink-0" aria-hidden />
                  {/macbook/i.test(r.label) ? "2 tot 4 werkdagen" : "1-2 werkdagen"}
                </span>
              </span>
              <span className="shrink-0 text-2xl font-semibold text-ink tabular-nums">{r.price}</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-sm text-muted">Doorlooptijd is een gemiddelde, uitgezonderd zon- en feestdagen.</p>
    </div>
  );
}
