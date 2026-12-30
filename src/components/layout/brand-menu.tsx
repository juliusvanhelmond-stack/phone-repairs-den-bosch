import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { BrandLabel, brandTile } from "@/components/devices/brand-logo";
import { useI18n } from "@/components/i18n/locale-provider";
import { Link } from "@/components/i18n/link";
import type { NavData } from "@/components/layout/nav-data";
import { cn } from "@/lib/utils";

/**
 * The brands in the "Reparaties" menu: equal tiles with the brand's own logo, two per row on phones and four from lg
 * (client request 2026-12-30). MacBook and Nintendo have one brand each and stand side by side under their own heading.
 */
export function BrandMenu({
  categories,
  compact,
  wrap = (link) => link,
  onNavigate,
}: {
  categories: NavData["categories"];
  /** The phone menu. */
  compact?: boolean;
  /** Wraps every link: the desktop menu needs Radix' own Link around it. */
  wrap?: (link: ReactNode) => ReactNode;
  onNavigate?: () => void;
}) {
  const { t } = useI18n();
  const grid = compact ? "grid grid-cols-2 gap-2" : "grid grid-cols-4 gap-1.5 xl:gap-2";

  return (
    <div className={cn("grid grid-cols-2", compact ? "gap-x-2 gap-y-5 p-px" : "gap-x-1.5 gap-y-6 xl:gap-x-2")}>
      {categories.map((cat, i) => {
        const single = cat.brands.length === 1;
        return (
          <div key={cat.id} className={single ? undefined : "col-span-2"}>
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <p className="text-base font-semibold tracking-tight text-ink">{cat.name}</p>
              {/* Rare brands without their own page. */}
              {i === 0 &&
                wrap(
                  <Link
                    href="/bijzondere-merken-reparatie"
                    onClick={onNavigate}
                    className="group/rest -my-2.5 flex items-center gap-1 py-2.5 text-sm font-medium whitespace-nowrap text-accent-strong underline-offset-4 hover:underline"
                  >
                    {t("Overige merken", "Other brands")}
                    <ArrowRight className="size-3.5 transition-transform group-hover/rest:translate-x-0.5" aria-hidden />
                  </Link>,
                )}
            </div>
            <ul className={single ? cn(grid, compact ? "grid-cols-1" : "grid-cols-2") : grid}>
              {cat.brands.map((b) => (
                <li key={b.href}>
                  {wrap(
                    <Link
                      href={b.href}
                      onClick={onNavigate}
                      className={cn(brandTile, "h-12 text-sm font-medium xl:font-semibold")}
                    >
                      <BrandLabel {...b} />
                    </Link>,
                  )}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
