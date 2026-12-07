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

/**
 * Mobile homepage shortcut into the device finder (client request 2026-12-06): a search field, the four
 * device types and the price button. It uses the finder further down the page (no second copy of the
 * device data): a tap focuses the finder's model search or opens the chosen type there.
 */
export function MobileQuickStart({ categories }: { categories: string[] }) {
  const { t } = useI18n();
  const open = (detail: FinderEventDetail) => {
    // Dispatched inside the tap, so the finder can focus its input and phones open the keyboard.
    window.dispatchEvent(new CustomEvent<FinderEventDetail>(FINDER_EVENT, { detail }));
  };
  return (
    <div className="mt-5 space-y-3 md:hidden">
      <button
        type="button"
        onClick={() => open({ search: true })}
        className="flex w-full items-center gap-3 rounded-2xl bg-surface px-4 py-3.5 text-left shadow-[var(--shadow-soft)] ring-1 ring-line transition-colors active:bg-mist"
      >
        <Search className="size-5 shrink-0 text-ink" aria-hidden />
        <span className="min-w-0">
          <span className="block font-semibold text-ink">{t("Zoek je toestel", "Find your device")}</span>
          <span className="block truncate text-sm text-muted">
            {t("Bijv. iPhone 15 Pro, Galaxy S23, iPad Air", "E.g. iPhone 15 Pro, Galaxy S23, iPad Air")}
          </span>
        </span>
      </button>
      <ul className="grid grid-cols-4 gap-2 max-[359px]:gap-1.5">
        {TILES.filter((tile) => categories.includes(tile.id)).map(({ id, nl, en, Icon, ...tile }) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => open({ category: id })}
              className="flex w-full flex-col items-center gap-1.5 rounded-2xl bg-surface px-1 py-3 shadow-[var(--shadow-soft)] ring-1 ring-line transition-colors active:bg-mist"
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
        className="flex h-13 w-full items-center justify-center gap-1.5 rounded-2xl bg-accent px-5 font-semibold text-white transition-colors active:bg-accent-strong"
      >
        {t("Bekijk jouw reparatieprijs", "See your repair price")}
        <ChevronRight className="size-5" aria-hidden />
      </a>
    </div>
  );
}
