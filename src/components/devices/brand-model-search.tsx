"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { DamageLinks } from "@/components/devices/damage-links";
import { NotRepaired } from "@/components/devices/not-repaired";
import { useI18n } from "@/components/i18n/locale-provider";
import { ClearSearch } from "@/components/ui/clear-search";
import { Link } from "@/components/i18n/link";
import { damageSearch } from "@/lib/damage-search";
import { repairSearch, withoutHalfRepairWord } from "@/lib/repair-search";
import { fixSpelling, fixTypos, matchesCompact, matchesModelNumber, notRepaired } from "@/lib/model-search";
import { normalizeSearch } from "@/lib/utils";

/**
 * Search field above a brand's model list (client request 2026-10-27). It filters the tiles that the
 * server rendered (`[data-model-search]` items inside `#modellen`), so all models stay in the HTML
 * without JavaScript. Every term must start a word, like the device finder's search.
 */
export function BrandModelSearch({ brandName }: { brandName: string }) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [count, setCount] = useState<number | null>(null);

  const refused = notRepaired(query);
  const { links, rest } = refused ? { links: [], rest: query } : damageSearch(query);

  function filter(value: string) {
    setQuery(value);
    const root = document.getElementById("modellen");
    if (!root) return;
    const items = [...root.querySelectorAll<HTMLElement>("[data-model-search]")];
    // Typos and spaces as in the device finder (client request 2026-12-16).
    const vocabulary = new Set(items.flatMap((item) => normalizeSearch(item.dataset.modelSearch ?? "").split(" ")));
    // Water damage and motherboard words filter nothing: they show their pages below. Repair words ("scherm") neither.
    const asked = repairSearch(damageSearch(value).rest).rest;
    const device = withoutHalfRepairWord(asked) ?? asked;
    const terms = fixTypos(fixSpelling(device), vocabulary).split(" ").filter(Boolean);
    let shown = 0;
    items.forEach((item) => {
      const words = normalizeSearch(item.dataset.modelSearch ?? "").split(" ");
      const codes = (item.dataset.modelCodes ?? "").split("|");
      const match =
        terms.every((term) => words.some((w) => w.startsWith(term))) ||
        matchesCompact(terms, words) ||
        matchesModelNumber(device, codes, [brandName]);
      item.hidden = !match;
      if (match) shown++;
    });
    // Hide series and sections that have no visible model left.
    root.querySelectorAll<HTMLElement>("[data-model-group]").forEach((group) => {
      group.hidden = !group.querySelector("[data-model-search]:not([hidden])");
    });
    setCount(terms.length ? shown : null);
  }

  return (
    <div className="w-full max-w-md">
      <label className="relative block">
        <span className="sr-only">{t(`Zoek een ${brandName} model`, `Search ${brandName} models`)}</span>
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => filter(e.target.value)}
          placeholder={t(`Zoek je ${brandName} model`, `Search your ${brandName} model`)}
          className="h-12 w-full rounded-full border border-field bg-surface pr-14 pl-12 text-base text-ink outline-none placeholder:text-muted focus:border-accent-strong focus:ring-4 focus:ring-accent/25 [&::-webkit-search-cancel-button]:hidden"
        />
        {query && <ClearSearch onClear={() => filter("")} />}
      </label>
      {links.length > 0 && (
        <div className="mt-2 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          <DamageLinks links={links} />
        </div>
      )}
      <p aria-live="polite" className="mt-2 min-h-5 text-sm text-muted">
        {refused ? (
          <NotRepaired device={refused} />
        ) : count === null || (links.length > 0 && !rest)
          ? ""
          : count === 0
            ? (
                <>
                  {t("Geen model gevonden. De kans is groot dat ik je toch kan helpen.", "No model found. There's a good chance I can still help you.")}{" "}
                  <Link href="/bijzondere-merken-reparatie" className="font-medium text-accent-strong underline underline-offset-4">
                    {t("Bekijk bijzondere merken", "See other brands")}
                  </Link>
                </>
              )
            : t(`${count} ${count === 1 ? "model" : "modellen"} gevonden`, `${count} ${count === 1 ? "model" : "models"} found`)}
      </p>
    </div>
  );
}
