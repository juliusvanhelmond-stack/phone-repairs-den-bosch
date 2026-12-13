"use client";

import { X } from "lucide-react";
import { useI18n } from "@/components/i18n/locale-provider";

/** ✕ inside a search field: empties it and puts the cursor back, so the visitor can search again. */
export function ClearSearch({ onClear }: { onClear: () => void }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-label={t("Zoekveld wissen", "Clear search")}
      onClick={(e) => {
        onClear();
        e.currentTarget.parentElement?.querySelector("input")?.focus();
      }}
      className="absolute top-1/2 right-1.5 grid size-11 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-ink focus-visible:ring-2 focus-visible:ring-accent"
    >
      <X className="size-5" aria-hidden />
    </button>
  );
}
