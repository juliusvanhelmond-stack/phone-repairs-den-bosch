import { ArrowRight } from "lucide-react";
import { Link } from "@/components/i18n/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** A CMS list whose lines all read "label | a | b | c" is a comparison table; the first line holds the column names. */
export function comparisonRows(bullets: string[]) {
  const rows = bullets.map((b) => b.split("|").map((cell) => cell.trim()));
  return rows.length > 1 && rows.every((r) => r.length === 4) ? rows : null;
}

/**
 * The three iPhone screen qualities side by side (client request 2026-12-29, without prices). In a narrow card the row
 * label sits above its three cells; the roles keep it a table for screen readers there.
 */
export function ScreenComparison({ rows: [head, ...rows], label, button }: { rows: string[][]; label: string; button: string }) {
  const row = "grid grid-cols-3 gap-x-3 border-t border-line py-3 first:border-t-0 @2xl:table-row";
  const cell = "min-w-0 text-left align-top @2xl:border-t @2xl:border-line @2xl:py-3.5 @2xl:pr-6";
  return (
    <div className="@container mt-5">
      <table role="table" aria-label={label} className="block w-full text-sm leading-snug text-ink @2xl:table @2xl:text-base">
        <thead role="rowgroup" className="block @2xl:table-header-group">
          <tr role="row" className={row}>
            {head.map((name, i) => (
              <th key={name} role="columnheader" scope="col" className={cn(cell, "self-end font-semibold @2xl:border-t-0", i === 0 && "sr-only @2xl:not-sr-only @2xl:text-transparent")}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block @2xl:table-row-group">
          {rows.map(([name, ...cells]) => (
            <tr key={name} role="row" className={cn(row, "first:border-t")}>
              <th role="rowheader" scope="row" className={cn(cell, "col-span-3 mb-1 font-normal text-muted @2xl:w-1/4")}>
                {name}
              </th>
              {cells.map((text, i) => (
                <td key={i} role="cell" className={cn(cell, "hyphens-auto break-words [hyphenate-limit-chars:10_4_4]")}>
                  {text}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Link href="/iphone-reparatie-den-bosch" className={cn(buttonVariants({ size: "lg" }), "mt-5 h-auto min-h-14 w-full whitespace-normal px-3 py-3 text-center text-base font-semibold text-balance sm:text-base")}>
        {button}
        <ArrowRight aria-hidden />
      </Link>
    </div>
  );
}
