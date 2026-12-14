"use client";

import { Search } from "lucide-react";
import { useI18n } from "@/components/i18n/locale-provider";

/** Event the device finder (#toestel-zoeken) listens to: open a category or focus its model search. */
export const FINDER_EVENT = "pr-finder";
export type FinderEventDetail = { category?: string; search?: boolean };

function openFinder(detail: FinderEventDetail) {
  // Dispatched inside the tap, so the finder can focus its input and phones open the keyboard.
  window.dispatchEvent(new CustomEvent<FinderEventDetail>(FINDER_EVENT, { detail }));
}

/**
 * Mobile homepage shortcuts into the device finder (client requests 2026-12-06/07). They use the finder further
 * down the page (no second copy of the device data): a tap focuses its model search or opens the chosen type.
 * The search is the one central element in the first screen (feedback 2026-12-07: the first screen felt too busy).
 * The device-type tiles and the price button were dropped the same day: the finder right below offers the same.
 */
export function HeroSearch() {
  const { t } = useI18n();
  return (
    // Since 2026-12-08 also on tablets and desktop, in place of the price and WhatsApp buttons (client request).
    <button
      type="button"
      onClick={() => openFinder({ search: true })}
      className="group mt-6 flex w-full items-center gap-3.5 rounded-2xl bg-surface px-5 py-4.5 text-left shadow-[var(--shadow-lift)] ring-2 ring-accent transition-colors active:bg-mist md:mt-8 md:max-w-xl md:py-3.5 md:pr-3.5 lg:mt-6"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-white md:hidden">
        <Search className="size-5" aria-hidden />
      </span>
      <Search className="size-5 shrink-0 text-muted max-md:hidden" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block text-[1.0625rem] font-semibold text-ink md:font-medium">{t("Zoek je toestel", "Find your device")}</span>
        <span className="block truncate text-sm text-muted">
          {t("Bijv. iPhone 15 Pro, Samsung S25 Ultra, Pixel 10 Pro", "E.g. iPhone 15 Pro, Samsung S25 Ultra, Pixel 10 Pro")}
        </span>
      </span>
      <span className="inline-flex h-11 shrink-0 items-center rounded-xl bg-accent px-5 font-semibold text-white transition-colors group-hover:bg-accent-strong max-md:hidden">
        {t("Zoek", "Search")}
      </span>
    </button>
  );
}
