"use client";

import { Search } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useI18n } from "@/components/i18n/locale-provider";
import { ClearSearch } from "@/components/ui/clear-search";
import { faqMatches } from "@/lib/faq-search";

/**
 * Search field of the FAQ page (Martijn, 2026-12-30). It hides the questions the server rendered (`[data-faq]` in
 * `#vragen`), so all of them stay in the HTML, like `BrandModelSearch`. `children` (the subject buttons) show while
 * nothing is typed. A link to one question (`#vraag-…`) opens it.
 */
export function FaqSearch({ whatsapp, children }: { whatsapp: string | null; children: ReactNode }) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [count, setCount] = useState(0);

  useEffect(() => {
    const open = () => {
      // Inside #vragen: after a click from the homepage its own FAQ, with the same ids, is still in the document.
      const item = location.hash.startsWith("#vraag-") && document.querySelector(`#vragen [id="${CSS.escape(decodeURIComponent(location.hash.slice(1)))}"]`);
      if (!item) return;
      item.querySelector<HTMLElement>("button[data-state=closed]")?.click();
      item.scrollIntoView();
    };
    open();
    addEventListener("hashchange", open);
    return () => removeEventListener("hashchange", open);
  }, []);

  function filter(value: string) {
    setQuery(value);
    const items = [...document.querySelectorAll<HTMLElement>("#vragen [data-faq]")];
    const fits = faqMatches(value, items.map((item) => item.textContent ?? ""));
    items.forEach((item, i) => (item.hidden = !fits[i]));
    document.querySelectorAll<HTMLElement>("#vragen [data-faq-group]").forEach((group) => {
      group.hidden = !group.querySelector("[data-faq]:not([hidden])");
    });
    setCount(fits.filter(Boolean).length);
  }

  return (
    <>
      <label className="relative block max-w-xl">
        <span className="sr-only">{t("Zoek in de vragen", "Search the questions")}</span>
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => filter(e.target.value)}
          placeholder={t("Zoek je vraag", "Search your question")}
          className="h-12 w-full rounded-full border border-field bg-surface pr-14 pl-12 text-base text-ink outline-none placeholder:text-muted focus:border-accent-strong focus:ring-4 focus:ring-accent/25 [&::-webkit-search-cancel-button]:hidden"
        />
        {query && <ClearSearch onClear={() => filter("")} />}
      </label>
      <p aria-live="polite" className="mt-3 text-sm text-muted empty:hidden">
        {query.trim() &&
          (count > 0 ? (
            t(`${count} ${count === 1 ? "vraag" : "vragen"} gevonden`, `${count} ${count === 1 ? "question" : "questions"} found`)
          ) : (
            <>
              {t("Geen vraag gevonden.", "No question found.")}{" "}
              {whatsapp && (
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="font-medium text-accent-strong underline underline-offset-4 hover:text-accent">
                  {t("Stel je vraag via WhatsApp", "Ask your question on WhatsApp")}
                </a>
              )}
            </>
          ))}
      </p>
      <div hidden={!!query.trim()}>{children}</div>
    </>
  );
}
