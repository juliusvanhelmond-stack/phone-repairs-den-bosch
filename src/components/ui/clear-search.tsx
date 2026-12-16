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
      className="absolute top-1/2 right-1.5 grid size-11 -translate-y-1/2 place-items-center rounded-full focus-visible:ring-2 focus-visible:ring-accent"
    >
      {/* Same look as the chat close button (client request 2026-12-16); the button around it stays 44px to tap. */}
      <span className="grid size-10 place-items-center rounded-full bg-[color-mix(in_srgb,var(--color-accent),black_25%)] text-white transition-colors hover:bg-[color-mix(in_srgb,var(--color-accent),black_40%)]">
        <X className="size-5" aria-hidden />
      </span>
    </button>
  );
}
