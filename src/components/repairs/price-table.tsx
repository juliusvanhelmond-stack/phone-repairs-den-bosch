import type { ReactNode } from "react";
import { Link } from "@/components/i18n/link";
import { RaisedEuro } from "@/components/repairs/row-badges";
import { cn } from "@/lib/utils";

/** Short price list: name (with a note below), price, each row linking to that price on the device page. */
export function PriceTable({
  title,
  as: Heading = "h2",
  rows,
  footer,
  className,
}: {
  title: string;
  as?: "h2" | "h3";
  rows: { key: string; name: string; note?: string | null; price: string; href: string }[];
  footer?: ReactNode;
  className?: string;
}) {
  if (!rows.length) return null;
  return (
    <div className={cn("overflow-hidden rounded-[var(--radius-card)] bg-surface text-ink ring-1 ring-line", className)}>
      <Heading className="px-5 pt-5 pb-3 text-base font-semibold tracking-tight sm:px-6">{title}</Heading>
      <table className="w-full border-t border-line text-left">
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="relative border-b border-line transition-colors last:border-0 hover:bg-mist">
              <th scope="row" className="py-2.5 pr-3 pl-5 font-medium sm:pl-6">
                {/* The link covers the whole row. */}
                <Link href={r.href} className="block text-base leading-snug after:absolute after:inset-0 hover:text-accent-strong">
                  {r.name}
                </Link>
                {r.note && <span className="block text-sm font-normal text-muted">{r.note}</span>}
              </th>
              <td className="py-2.5 pr-5 text-right font-bold whitespace-nowrap tabular-nums sm:pr-6"><RaisedEuro price={r.price} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      {footer && <div className="border-t border-line px-5 py-3.5 text-sm text-muted sm:px-6">{footer}</div>}
    </div>
  );
}
