import { Link } from "@/components/i18n/link";
import { ArrowRight } from "lucide-react";
import { DevicePhoto } from "@/components/devices/device-photo";
import { devicePath, getBrand } from "@/lib/catalog";
import type { DeviceModel } from "@/types/content";
import type { Locale } from "@/lib/i18n";
import { priceLines } from "@/lib/price-lines";
import { cn, tidy } from "@/lib/utils";

/** Only what the photo needs crosses to the browser: long model lists stay light. */
const photoOf = ({ brandId, name, art, photo }: DeviceModel) => ({ brandId, name, art, photo });

/** `compact`: denser cards for long model lists (brand pages), so a visitor finds a model faster (2026-10-15). */
export function DeviceCard({ device, compact, className }: { device: DeviceModel; compact?: boolean; className?: string }) {
  const wide = device.art === "laptop";
  const medium = device.art.startsWith("tablet") || device.art === "phone-foldable";
  return (
    <Link
      href={devicePath(device)}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ring-line transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] hover:ring-line-strong",
        className,
      )}
    >
      <div className={cn("relative flex items-center justify-center tone-light photo-stage overflow-hidden border-b border-line", compact ? "h-20 px-3 py-2 sm:h-28 lg:h-32" : "h-44 px-5 py-3")}>
        <DevicePhoto
          device={photoOf(device)}
          decorative
          sizes={compact ? "(min-width: 1280px) 12rem, (min-width: 768px) 22vw, 45vw" : "(min-width: 1024px) 18rem, (min-width: 768px) 30vw, 45vw"}
          artClassName={cn(
            "h-full w-auto",
            compact ? (wide ? "max-w-40" : medium ? "max-w-24" : "max-w-16") : wide ? "max-w-56" : medium ? "max-w-32" : "max-w-[5.5rem]",
          )}
        />
      </div>
      <div className={cn("flex flex-1 items-center justify-between gap-3", compact ? "px-3.5 py-3" : "p-5")}>
        <span>
          <span className="block text-sm text-muted">{getBrand(device.brandId)?.name}</span>
          <span className={cn("block font-medium tracking-tight text-ink", compact && "text-base leading-snug")}>{tidy(device.name)}</span>
        </span>
        <span className={cn("grid shrink-0 place-items-center rounded-full bg-mist text-ink transition-colors group-hover:bg-accent group-hover:text-white", compact ? "size-7 max-sm:hidden" : "size-9")}>
          <ArrowRight className="size-4" aria-hidden />
        </span>
      </div>
    </Link>
  );
}

/**
 * Small tile for long model lists (brand pages): photo and name only, many per row, so a visitor
 * finds a model at a glance (client request 2026-10-16, after the grid of thephonelab.nl).
 */
export function DeviceTile({ device, locale, className }: { device: DeviceModel; locale: Locale; className?: string }) {
  const wide = device.art === "laptop" || device.art === "console";
  const medium = device.art.startsWith("tablet") || device.art === "phone-foldable";
  // The screen, or both screens of a foldable; without a screen price the first repair that has one (2026-12-29).
  const prices = priceLines(device, locale).filter((l, i) => i === 0 || l.repairId === "scherm-vervangen");
  return (
    <Link
      href={devicePath(device)}
      className={cn("group flex h-full flex-col items-center gap-2 bg-surface px-2 pt-3 pb-3 text-center transition-colors hover:bg-mist", className)}
    >
      <span className="tone-light photo-stage flex h-20 w-full items-center justify-center overflow-hidden rounded-xl sm:h-24">
        <DevicePhoto
          device={photoOf(device)}
          decorative
          sizes="(min-width: 1024px) 8rem, (min-width: 640px) 16vw, 30vw"
          artClassName={cn("h-full w-auto py-1.5", wide ? "max-w-24" : medium ? "max-w-14" : "max-w-10")}
        />
      </span>
      <span className="text-sm leading-snug font-medium text-ink group-hover:text-accent-strong">{tidy(device.name)}</span>
      {prices.length > 0 && (
        <span className="mt-auto text-sm leading-snug text-muted tabular-nums">
          {prices.map((l) => {
            // "vanaf € 129": the amount on its own line, larger than the rest.
            const [, from, amount] = /^(.*?)(€.*)$/.exec(l.price) ?? [null, l.price, ""];
            return (
              <span key={l.short} className="block">
                {/* Soft hyphen: "Buitenscherm" is wider than a tile on a tablet on its side. */}
                {l.short.replace("scherm", "\u00adscherm")} {from}
                <span className="block text-base font-bold whitespace-nowrap text-ink">{amount}</span>
              </span>
            );
          })}
        </span>
      )}
    </Link>
  );
}
