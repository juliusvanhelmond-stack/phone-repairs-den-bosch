"use client";

import { ChevronRight, Gamepad2, Laptop, Search, Smartphone, Tablet } from "lucide-react";
import { useI18n } from "@/components/i18n/locale-provider";

/** Event the device finder (#toestel-zoeken) listens to: open a category or focus its model search. */
export const FINDER_EVENT = "pr-finder";
export type FinderEventDetail = { category?: string; search?: boolean };

const TILES = [
  { id: "smartphone", nl: "Telefoon", en: "Phone", Icon: Smartphone },
  { id: "tablet", nl: "Tablet", en: "Tablet", Icon: Tablet, landscape: true },
  { id: "laptop", nl: "MacBook", en: "MacBook", Icon: Laptop },
  { id: "console", nl: "Console", en: "Console", Icon: Gamepad2 },
] as const;

function openFinder(detail: FinderEventDetail) {
  // Dispatched inside the tap, so the finder can focus its input and phones open the keyboard.
  window.dispatchEvent(new CustomEvent<FinderEventDetail>(FINDER_EVENT, { detail }));
}

/**
 * Mobile homepage shortcuts into the device finder (client requests 2026-12-06/07). They use the finder further
 * down the page (no second copy of the device data): a tap focuses its model search or opens the chosen type.
 * The search is the one central element in the first screen; the device types and the price button sit lower,
 * below the benefits (feedback 2026-12-07: the first screen felt too busy).
 */
export function MobileSearch() {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={() => openFinder({ search: true })}
      className="mt-6 flex w-full items-center gap-3.5 rounded-2xl bg-surface px-5 py-4.5 text-left shadow-[var(--shadow-lift)] ring-2 ring-accent transition-colors active:bg-mist md:hidden"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-white">
        <Search className="size-5" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-[1.0625rem] font-semibold text-ink">{t("Zoek je toestel", "Find your device")}</span>
        <span className="block truncate text-sm text-muted">
          {t("Bijv. iPhone 15 Pro, Galaxy S23, iPad Air", "E.g. iPhone 15 Pro, Galaxy S23, iPad Air")}
        </span>
      </span>
    </button>
  );
}

export function MobileDeviceTypes({ categories }: { categories: string[] }) {
  const { t } = useI18n();
  return (
    <div className="mt-8 space-y-3 md:hidden">
      <p className="text-sm text-muted">{t("Of kies je soort toestel", "Or choose your type of device")}</p>
      <ul className="grid grid-cols-4 gap-2 max-[359px]:gap-1.5">
        {TILES.filter((tile) => categories.includes(tile.id)).map(({ id, nl, en, Icon, ...tile }) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => openFinder({ category: id })}
              className="flex w-full flex-col items-center gap-1.5 rounded-2xl bg-surface px-1 py-3 ring-1 ring-line transition-colors active:bg-mist"
            >
              {/* The tablet lies on its side so it does not look like the phone. */}
              <Icon className={`size-7 text-ink ${"landscape" in tile ? "rotate-90" : ""}`} strokeWidth={1.6} aria-hidden />
              <span className="text-[0.8125rem] font-semibold text-ink max-[359px]:text-[0.6875rem]">{t(nl, en)}</span>
            </button>
          </li>
        ))}
      </ul>
      <a
        href="#toestel-zoeken"
        className="flex h-12 w-full items-center justify-center gap-1.5 rounded-2xl font-semibold text-accent-strong ring-1 ring-accent/60 transition-colors active:bg-mist dark:text-accent-light"
      >
        {t("Bekijk jouw reparatieprijs", "See your repair price")}
        <ChevronRight className="size-5" aria-hidden />
      </a>
    </div>
  );
}
